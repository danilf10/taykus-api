import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import chatRoutes from './routes/chat.js';
import bookingRoutes from './routes/bookings.js';
import availabilityRoutes from './routes/availability.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/chat', chatRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/availability', availabilityRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Taykus Padel Chatbot API is running' });
});

app.listen(PORT, () => {
  console.log(`🎾 Server running on http://localhost:${PORT}`);
  console.log(`📝 API docs available at http://localhost:${PORT}/health`);
});
