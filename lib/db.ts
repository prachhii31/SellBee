import "server-only";
import mongoose from "mongoose";

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };

// Reuse the connection across hot reloads in dev and across invocations in prod.
const globalForMongoose = globalThis as unknown as { _mongoose?: Cache };
const cached: Cache = (globalForMongoose._mongoose ??= { conn: null, promise: null });

export async function connectDB() {
  if (cached.conn) return cached.conn;

  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. Add it to .env.local");

  // Fail after 5s instead of mongoose's default 30s when the database is unreachable.
  cached.promise ??= mongoose.connect(uri, { bufferCommands: false, serverSelectionTimeoutMS: 5000 });
  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    const host = uri.replace(/\/\/[^@]*@/, "//***@"); // hide credentials
    throw new Error(`Could not connect to MongoDB at ${host}. Is MongoDB running? (${(err as Error).message})`);
  }
  return cached.conn;
}
