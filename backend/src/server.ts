import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRoutes from './routes/api.js';
import { initDatabase } from './config/db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend Vite dev server
app.use(cors());
app.use(express.json());

// Initialize Database Schema
initDatabase();

// Register API Routes
app.use('/api', apiRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', academy: 'Success Career Academy, Yeola', time: new Date() });
});

app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 Success Career Academy ERP API Server running on port ${PORT}`);
  console.log(`📍 Location: Yeola, Maharashtra`);
  console.log(`=======================================================`);
});
