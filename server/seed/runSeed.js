import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB, isMongoConnected } from '../config/db.js';
import { seedUpgradesIfEmpty } from './seedUpgrades.js';

async function main() {
  const connected = await connectDB();
  if (!connected || !isMongoConnected()) {
    console.error('MongoDB is not connected. Set a valid MONGODB_URI in server/.env to run the seed script.');
    process.exit(1);
  }
  await seedUpgradesIfEmpty();
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
