import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB, isMongoConnected } from './config/db.js';
import { seedUpgradesIfEmpty } from './seed/seedUpgrades.js';
import healthRoutes from './routes/healthRoutes.js';
import upgradeRoutes from './routes/upgradeRoutes.js';
import scoreRoutes from './routes/scoreRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST', 'OPTIONS'],
  })
);
app.use(express.json({ limit: '16kb' }));

// REST API routes
app.use('/api/health', healthRoutes);
app.use('/api/upgrades', upgradeRoutes);
app.use('/api/scores', scoreRoutes);

// 404 & centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  const mongoOk = await connectDB();
  if (mongoOk && isMongoConnected()) {
    try {
      await seedUpgradesIfEmpty();
    } catch (err) {
      console.error('[Seed] Failed to seed upgrades:', err.message);
    }
  }

  app.listen(PORT, () => {
    console.log(`[Server] MiniBonk API listening on http://localhost:${PORT}`);
  });
}

startServer();
