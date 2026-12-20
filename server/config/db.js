import dns from 'node:dns';
import mongoose from 'mongoose';

let dbMode = 'uninitialized'; // 'mongodb' | 'memory-fallback'

export function isMongoConnected() {
  return dbMode === 'mongodb' && mongoose.connection.readyState === 1;
}

export function getDbMode() {
  return dbMode;
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    dbMode = 'memory-fallback';
    console.warn(
      '[DB WARNING] MONGODB_URI is not set. Running in graceful IN-MEMORY FALLBACK mode. ' +
        'Configure MONGODB_URI in server/.env for persistent MongoDB storage.'
    );
    return false;
  }

  // Workaround for Windows/ISP DNS servers that refuse SRV lookups (querySrv ECONNREFUSED)
  if (uri.startsWith('mongodb+srv://')) {
    try {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    } catch {
      // Ignore if environment disallows overriding DNS servers
    }
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    dbMode = 'mongodb';
    console.log(`[DB] Connected to MongoDB (${mongoose.connection.name})`);
    return true;
  } catch (err) {
    dbMode = 'memory-fallback';
    console.warn(
      `[DB WARNING] Could not connect to MongoDB (${err.message}). ` +
        'Falling back to IN-MEMORY mode so the API remains usable.'
    );
    return false;
  }
}
