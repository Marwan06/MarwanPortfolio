import "dotenv/config";
import path from "node:path";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import {
  closeDatabase,
  connectDatabase,
  databaseState,
  getUploadBucket,
} from "./db.js";
import routes from "./routes.js";
import { errorHandler } from "./middleware.js";

const app = express();

app.set("trust proxy", 1);
const port = Number(process.env.PORT) || 5000;

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");

app.use((_request, response, next) => {
  response.setHeader("Cache-Control", "no-store");
  next();
});

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin is not allowed by CORS."));
    },
  }),
);

app.use(express.json({ limit: "32kb" }));

app.get("/api/health", (_request, response) => {
  const dbConnected = databaseState() === 1;

  response.status(dbConnected ? 200 : 503).json({
    status: dbConnected ? "ok" : "database_disconnected",
    database: dbConnected ? "connected" : "disconnected",
  });
});

// Serve images from GridFS when MongoDB is available.
app.get("/uploads/:filename", async (request, response, next) => {
  if (databaseState() !== 1) {
    return next();
  }

  try {
    const bucket = getUploadBucket();

    const file = await bucket
      .find({ filename: request.params.filename })
      .limit(1)
      .next();

    // Image is not in GridFS: try the old Railway storage.
    if (!file) {
      return next();
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/avif",
    ];

    const contentType = file.metadata?.contentType;

    if (!allowedTypes.includes(contentType)) {
      return response.status(415).json({
        error: "Unsupported image type.",
      });
    }

    response.setHeader("Content-Type", contentType);
    response.setHeader("Content-Length", file.length);
    response.setHeader("Cache-Control", "public, max-age=2592000, immutable");
    response.setHeader("X-Content-Type-Options", "nosniff");

    const downloadStream = bucket.openDownloadStream(file._id);

    downloadStream.on("error", (error) => {
      if (!response.headersSent) {
        next(error);
      } else {
        response.destroy(error);
      }
    });

    downloadStream.pipe(response);
  } catch (error) {
    // If MongoDB disconnected during the request, try old file storage.
    if (databaseState() !== 1) {
      return next();
    }

    next(error);
  }
});

// Keep old Railway images accessible during migration.
app.use(
  "/uploads",
  express.static(path.resolve(process.env.UPLOAD_DIR || "uploads"), {
    maxAge: "30d",
    immutable: true,
    setHeaders(response) {
      response.setHeader("X-Content-Type-Options", "nosniff");
    },
  }),
);

app.use("/api", routes);

app.use((_request, _response, next) => {
  const error = new Error("Route not found.");
  error.status = 404;
  next(error);
});

app.use(errorHandler);

let shuttingDown = false;

const server = app.listen(port, "0.0.0.0", () => {
  console.info(`Backend listening on port ${port}.`);
});

connectDatabase().catch((error) => {
  console.error(`MongoDB connection failed: ${error.message}`);
});

async function shutdown(signal) {
  if (shuttingDown) return;

  shuttingDown = true;
  console.info(`${signal} received; closing server.`);

  const forceTimer = setTimeout(() => process.exit(1), 10_000);
  forceTimer.unref();

  server.close(async (error) => {
    try {
      await closeDatabase();
      clearTimeout(forceTimer);
      process.exit(error ? 1 : 0);
    } catch (closeError) {
      console.error("Shutdown failed:", closeError);
      process.exit(1);
    }
  });
}

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));
