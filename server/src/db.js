import dns from 'node:dns';
import mongoose from 'mongoose';

// The user's Windows DNS resolver rejected Atlas SRV queries; Google DNS succeeded.
if (process.platform === 'win32') {
  dns.setServers(['8.8.8.8']);
}

export async function connectDatabase(uri = process.env.MONGODB_URI) {
  if (!uri) {
    console.warn('MONGODB_URI is not configured; database connection is disabled.');
    return false;
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  console.info('Connected to MongoDB Atlas.');
  return true;
}

export function databaseState() {
  return mongoose.connection.readyState;
}

export async function closeDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
