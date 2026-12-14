import { Router } from "express";
import multer from "multer";
import { randomUUID } from "node:crypto";
import { fileTypeFromBuffer } from "file-type";
import sharp from "sharp";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import Project from "./models/Project.js";
import Message from "./models/Message.js";
import Admin from "./models/Admin.js";
import SiteSettings from "./models/SiteSettings.js";
import { databaseState, getUploadBucket } from "./db.js";
import {
  ApiError,
  requireAdmin,
  requireFields,
  validateUrl,
} from "./middleware.js";

const router = Router();

const mediaUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
});

const messageLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many messages. Please try again later." },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many login attempts. Please try again later." },
});

const dummyPasswordHash =
  "$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy";

const projectFields = ["title", "description"];

function validateProject(body) {
  requireFields(body, projectFields);

  if (
    body.projectType !== undefined &&
    (typeof body.projectType !== "string" || body.projectType.length > 80)
  ) {
    throw new ApiError(400, "projectType must be a short text value.");
  }

  validateUrl(body.imageUrl, "imageUrl", { optional: true });

  if (
    body.images !== undefined &&
    (!Array.isArray(body.images) ||
      body.images.length > 20 ||
      body.images.some((x) => typeof x !== "string" || x.length > 2048))
  ) {
    throw new ApiError(400, "images must be an array of up to 20 URLs.");
  }

  for (const image of body.images || []) {
    validateUrl(image, "images");
  }

  for (const field of [
    "headline",
    "overview",
    "challenge",
    "outcome",
    "role",
    "dataNote",
  ]) {
    if (body[field] !== undefined && typeof body[field] !== "string") {
      throw new ApiError(400, `${field} must be text.`);
    }
  }

  if (
    body.highlights !== undefined &&
    (!Array.isArray(body.highlights) ||
      body.highlights.length > 20 ||
      body.highlights.some(
        (x) => typeof x !== "string" || !x.trim() || x.length > 240,
      ))
  ) {
    throw new ApiError(
      400,
      "highlights must be an array of up to 20 text items.",
    );
  }

  validateUrl(body.liveUrl, "liveUrl", { optional: true });
  validateUrl(body.dashboardUrl, "dashboardUrl", { optional: true });
  validateUrl(body.githubUrl, "githubUrl", { optional: true });

  if (
    body.techStack !== undefined &&
    (!Array.isArray(body.techStack) ||
      body.techStack.length > 30 ||
      body.techStack.some(
        (x) => typeof x !== "string" || !x.trim() || x.length > 50,
      ))
  ) {
    throw new ApiError(
      400,
      "techStack must be an array of up to 30 non-empty strings.",
    );
  }

  if (
    body.order !== undefined &&
    (!Number.isInteger(body.order) || body.order < 0)
  ) {
    throw new ApiError(400, "order must be a non-negative integer.");
  }
}

router.get("/settings", async (_req, res) => {
  const settings = await SiteSettings.findOne({ key: "main" }).lean();
  res.json(settings || {});
});

router.put("/settings", requireAdmin, async (req, res) => {
  const allowed = [
    "name",
    "role",
    "intro",
    "about",
    "location",
    "email",
    "github",
    "linkedin",
    "cvUrl",
    "availability",
    "heroEyebrow",
    "heroTitleBefore",
    "heroTitleAfter",
    "heroIntroAr",
    "seoTitle",
    "seoDescription",
    "ogImage",
  ];

  const update = Object.fromEntries(
    Object.entries(req.body || {}).filter(
      ([key, value]) =>
        allowed.includes(key) &&
        typeof value === "string" &&
        value.length <= 4000,
    ),
  );

  const settings = await SiteSettings.findOneAndUpdate(
    { key: "main" },
    { $set: update, $setOnInsert: { key: "main" } },
    { new: true, upsert: true, runValidators: true },
  );

  res.json(settings);
});

// Upload optimized images to MongoDB GridFS.
router.post("/uploads", requireAdmin, (req, res, next) =>
  mediaUpload.single("file")(req, res, async (error) => {
    if (error) {
      return next(
        new ApiError(
          400,
          error.code === "LIMIT_FILE_SIZE"
            ? "Image must be 8MB or smaller."
            : "Image upload failed.",
        ),
      );
    }

    if (!req.file) {
      return next(new ApiError(400, "An image file is required."));
    }

    try {
      const detectedType = await fileTypeFromBuffer(req.file.buffer);

      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "image/avif",
      ];

      if (!allowedTypes.includes(detectedType?.mime)) {
        return next(
          new ApiError(
            400,
            "Only valid JPG, PNG, WEBP, GIF, and AVIF images are allowed.",
          ),
        );
      }

      if (databaseState() !== 1) {
        throw new ApiError(503, "Image storage is not connected.");
      }

      let optimizedBuffer;
      let outputType;
      let extension;

      // Preserve animated GIFs instead of converting them into static images.
      if (detectedType.mime === "image/gif") {
        optimizedBuffer = req.file.buffer;
        outputType = "image/gif";
        extension = "gif";
      } else {
        optimizedBuffer = await sharp(req.file.buffer, {
          limitInputPixels: 40_000_000,
        })
          .rotate()
          .resize({
            width: 1600,
            height: 1200,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({
            quality: 80,
            effort: 4,
          })
          .toBuffer();

        outputType = "image/webp";
        extension = "webp";
      }

      const filename = `${Date.now()}-${randomUUID()}.${extension}`;
      const bucket = getUploadBucket();

      const uploadStream = bucket.openUploadStream(filename, {
        metadata: {
          contentType: outputType,
          originalName: req.file.originalname,
          originalSize: req.file.size,
          size: optimizedBuffer.length,
          originalType: detectedType.mime,
        },
      });

      await new Promise((resolve, reject) => {
        uploadStream.once("error", reject);
        uploadStream.once("finish", resolve);
        uploadStream.end(optimizedBuffer);
      });

      const origin = (
        process.env.PUBLIC_API_URL || `${req.protocol}://${req.get("host")}`
      ).replace(/\/$/, "");

      const savedPercentage =
        req.file.size > 0
          ? Math.round((1 - optimizedBuffer.length / req.file.size) * 100)
          : 0;

      console.info("GRIDFS UPLOAD SUCCESS:", {
        filename,
        originalSize: req.file.size,
        optimizedSize: optimizedBuffer.length,
        savedPercentage,
        contentType: outputType,
      });

      return res.status(201).json({
        url: `${origin}/uploads/${encodeURIComponent(filename)}`,
        name: req.file.originalname,
        size: optimizedBuffer.length,
        originalSize: req.file.size,
        type: outputType,
      });
    } catch (uploadError) {
      if (uploadError instanceof ApiError) {
        return next(uploadError);
      }

      console.error("Image processing/upload failed:", uploadError);

      return next(new ApiError(400, "Image processing or upload failed."));
    }
  }),
);

router.get("/projects", async (_req, res) => {
  res.json(await Project.find().sort({ order: 1, createdAt: -1 }));
});

router.post("/projects", requireAdmin, async (req, res) => {
  validateProject(req.body);

  const project = await Project.create({
    ...req.body,
    techStack: req.body.techStack ?? [],
  });

  res.status(201).json(project);
});

router.put("/projects/:id", requireAdmin, async (req, res) => {
  validateProject(req.body);

  const allowed = [
    "title",
    "description",
    "projectType",
    "imageUrl",
    "images",
    "headline",
    "overview",
    "challenge",
    "outcome",
    "role",
    "highlights",
    "dataNote",
    "techStack",
    "liveUrl",
    "dashboardUrl",
    "githubUrl",
    "order",
  ];

  const update = Object.fromEntries(
    Object.entries(req.body).filter(([key]) => allowed.includes(key)),
  );

  const project = await Project.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true,
  });

  if (!project) throw new ApiError(404, "Project not found.");

  res.json(project);
});

router.delete("/projects/:id", requireAdmin, async (req, res) => {
  const project = await Project.findByIdAndDelete(req.params.id);

  if (!project) throw new ApiError(404, "Project not found.");

  res.status(204).end();
});

router.post("/messages", messageLimiter, async (req, res) => {
  const { name, email, type, message } = req.body ?? {};
  const honeypot = req.body?.honeypot;

  if (
    honeypot !== undefined &&
    honeypot !== null &&
    honeypot !== "" &&
    !(typeof honeypot === "string" && !honeypot.trim())
  ) {
    return res.status(201).json({ success: true });
  }

  requireFields({ name, email, message }, ["name", "email", "message"]);

  if (
    name.trim().length > 120 ||
    email.trim().length > 254 ||
    message.trim().length > 5000
  ) {
    throw new ApiError(400, "A field exceeds its maximum length.");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw new ApiError(400, "email must be valid.");
  }

  if (!["Job offer", "Freelance", "Other"].includes(type)) {
    throw new ApiError(400, "type must be Job offer, Freelance, or Other.");
  }

  const saved = await Message.create({ name, email, type, message });

  if (process.env.ADMIN_EMAIL) {
    const emailSubject = `New portfolio message: ${type}`;
    const emailText = `From: ${name} <${email}>\nType: ${type}\n\n${message}`;

    try {
      if (process.env.BREVO_API_KEY && process.env.BREVO_SENDER_EMAIL) {
        const brevoResponse = await fetch(
          "https://api.brevo.com/v3/smtp/email",
          {
            method: "POST",
            headers: {
              accept: "application/json",
              "api-key": process.env.BREVO_API_KEY,
              "content-type": "application/json",
            },
            body: JSON.stringify({
              sender: {
                email: process.env.BREVO_SENDER_EMAIL,
                name: process.env.BREVO_SENDER_NAME || "Marwan Portfolio",
              },
              to: [{ email: process.env.ADMIN_EMAIL }],
              replyTo: { email },
              subject: emailSubject,
              textContent: emailText,
            }),
          },
        );

        if (!brevoResponse.ok) {
          throw new Error(`Brevo API returned ${brevoResponse.status}.`);
        }
      } else if (process.env.SMTP_HOST && process.env.SMTP_FROM) {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT) || 587,
          secure: process.env.SMTP_SECURE === "true",
          auth: process.env.SMTP_USER
            ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
            : undefined,
        });

        await transporter.sendMail({
          from: process.env.SMTP_FROM,
          to: process.env.ADMIN_EMAIL,
          replyTo: email,
          subject: emailSubject,
          text: emailText,
        });
      }
    } catch (error) {
      console.error("Contact notification email failed:", error.message);
    }
  }

  res.status(201).json({ success: true, id: saved.id });
});

router.get("/messages", requireAdmin, async (_req, res) => {
  res.json(await Message.find().sort({ createdAt: -1 }));
});

router.patch("/messages/:id", requireAdmin, async (req, res) => {
  const message = await Message.findByIdAndUpdate(
    req.params.id,
    { isRead: true },
    { new: true, runValidators: true },
  );

  if (!message) throw new ApiError(404, "Message not found.");

  res.json(message);
});

router.delete("/messages/:id", requireAdmin, async (req, res) => {
  const message = await Message.findByIdAndDelete(req.params.id);

  if (!message) throw new ApiError(404, "Message not found.");

  res.status(204).end();
});

router.post("/auth/login", loginLimiter, async (req, res) => {
  const { email, password } = req.body ?? {};

  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password ||
    email.length > 254 ||
    password.length > 128
  ) {
    throw new ApiError(400, "email and password are required.");
  }

  if (databaseState() !== 1) {
    throw new ApiError(
      503,
      "Database is not connected. Check server/.env and restart the server.",
    );
  }

  const admin = await Admin.findOne({
    email: email.trim().toLowerCase(),
  }).select("+passwordHash");

  const passwordMatches = await bcrypt.compare(
    password,
    admin?.passwordHash || dummyPasswordHash,
  );

  if (!admin || !passwordMatches) {
    throw new ApiError(401, "Invalid email or password.");
  }

  if (!process.env.JWT_SECRET) {
    throw new ApiError(503, "Login is not configured.");
  }

  const token = jwt.sign({ sub: admin.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "30m",
  });

  res.json({
    token,
    expiresIn: process.env.JWT_EXPIRES_IN || "30m",
  });
});

export default router;
