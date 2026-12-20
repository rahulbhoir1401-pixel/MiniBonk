import Upgrade from '../models/Upgrade.js';
import { isMongoConnected } from '../config/db.js';
import { getMemoryUpgrades } from '../store/memoryStore.js';

export async function getUpgrades(_req, res, next) {
  try {
    if (!isMongoConnected()) {
      return res.status(200).json({
        source: 'memory-fallback',
        upgrades: getMemoryUpgrades(),
      });
    }

    const upgrades = await Upgrade.find().sort({ rarity: 1, name: 1 }).lean();
    return res.status(200).json({
      source: 'mongodb',
      upgrades,
    });
  } catch (err) {
    return next(err);
  }
}
