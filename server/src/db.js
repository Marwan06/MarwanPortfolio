import dns from "node:dns";
import mongoose from "mongoose";

if (process.platform === "win32") {
  dns.setServers(["8.8.8.8"]);
}

let uploadBucket = null;

export async function connectDatabase(uri = process.env.MONGODB_URI) {
  if (!uri) {
    console.warn(
      "MONGODB_URI is not configured; database connection is disabled.",
    );
    return false;
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });

  uploadBucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: "uploads",
  });

  console.info("Connected to MongoDB Atlas.");
  console.info("MongoDB GridFS upload storage initialized.");

  return true;
}

export function getUploadBucket() {
  if (mongoose.connection.readyState !== 1 || !uploadBucket) {
    throw new Error("MongoDB upload storage is not available.");
  }

  return uploadBucket;
}

export function databaseState() {
  return mongoose.connection.readyState;
}

export async function closeDatabase() {
  if (mongoose.connection.readyState !== 0) {
    uploadBucket = null;
    await mongoose.disconnect();
  }
}
