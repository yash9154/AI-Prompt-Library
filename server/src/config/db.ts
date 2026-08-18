import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async (): Promise<void> => {
  try {
    const rawUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/prompt-library';
    // Mask password for logging
    const maskedUri = rawUri.replace(/(:)\/\/.+?:.+?@/, '$1//*****:*****@');
    console.log(`Attempting MongoDB connect with URI: ${maskedUri}`);
    const conn = await mongoose.connect(rawUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

export default connectDB;
