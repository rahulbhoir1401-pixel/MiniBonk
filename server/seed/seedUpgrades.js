import Upgrade from '../models/Upgrade.js';
import { UPGRADES_SEED } from './upgradesData.js';

export async function seedUpgradesIfEmpty() {
  const count = await Upgrade.countDocuments();
  if (count > 0) {
    console.log(`[Seed] Upgrades collection already has ${count} items; skipping seed.`);
    return count;
  }

  await Upgrade.insertMany(UPGRADES_SEED);
  console.log(`[Seed] Inserted ${UPGRADES_SEED.length} cartoon upgrade cards into MongoDB.`);
  return UPGRADES_SEED.length;
}
