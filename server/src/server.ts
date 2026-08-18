import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db';
import promptRoutes from './routes/prompts';

// Keep dotenv override consistent for dev convenience (remove before production)
dotenv.config({ override: true });

const app = express();

// Connect to Database
connectDB();

// Middleware
const origin = process.env.CLIENT_ORIGIN || '*';
app.use(cors({ origin }));
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/prompts', promptRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
