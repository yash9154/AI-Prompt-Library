import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load env (override existing system vars during local development)
dotenv.config({ override: true });

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  // eslint-disable-next-line @typescript-eslint/naming-convention
  // allow caching across lambda invocations
  var _mongooseCache: MongooseCache | undefined;
}

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/prompt-library';

const connectDB = async (): Promise<typeof mongoose> => {
  if (global._mongooseCache && global._mongooseCache.conn) {
    return global._mongooseCache.conn;
  }

  if (!global._mongooseCache) global._mongooseCache = { conn: null, promise: null };

  if (!global._mongooseCache.promise) {
    console.log('Attempting MongoDB connect (serverless-friendly)');
    global._mongooseCache.promise = mongoose.connect(MONGODB_URI).then((m) => {
      global._mongooseCache!.conn = m;
      console.log(`MongoDB Connected: ${m.connection.host}`);
      return m;
    });
  }

  return global._mongooseCache.promise;
};

export default connectDB;
