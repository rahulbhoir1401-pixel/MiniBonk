import Score from '../models/Score.js';
import { isMongoConnected } from '../config/db.js';
import { addMemoryScore, getMemoryTopScores } from '../store/memoryStore.js';

export async function getTopScores(_req, res, next) {
  try {
    if (!isMongoConnected()) {
      return res.status(200).json({
        source: 'memory-fallback',
        scores: getMemoryTopScores(10),
      });
    }

    const scores = await Score.find()
      .sort({ score: -1, createdAt: 1 })
      .limit(10)
      .lean();

    return res.status(200).json({
      source: 'mongodb',
      scores,
    });
  } catch (err) {
    return next(err);
  }
}

export async function createScore(req, res, next) {
  try {
    const payload = req.validatedScore;

    if (!isMongoConnected()) {
      const saved = addMemoryScore(payload);
      return res.status(201).json({
        source: 'memory-fallback',
        score: saved,
      });
    }

    const created = await Score.create(payload);
    return res.status(201).json({
      source: 'mongodb',
      score: created,
    });
  } catch (err) {
    return next(err);
  }
}
