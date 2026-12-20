import { UPGRADES_SEED } from '../seed/upgradesData.js';

const memoryUpgrades = UPGRADES_SEED.map((u, idx) => ({
  _id: `mem-upgrade-${idx + 1}`,
  ...u,
}));

const memoryScores = [];
let nextScoreId = 1;

export function getMemoryUpgrades() {
  return memoryUpgrades;
}

export function getMemoryTopScores(limit = 10) {
  return [...memoryScores]
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(a.createdAt) - new Date(b.createdAt);
    })
    .slice(0, limit);
}

export function addMemoryScore(payload) {
  const doc = {
    _id: `mem-score-${nextScoreId++}`,
    playerName: payload.playerName,
    score: payload.score,
    survivalTimeSec: payload.survivalTimeSec,
    kills: payload.kills,
    maxLevel: payload.maxLevel,
    upgradesPicked: payload.upgradesPicked,
    characterId: payload.characterId || 'fox',
    createdAt: new Date().toISOString(),
  };
  memoryScores.push(doc);
  return doc;
}
