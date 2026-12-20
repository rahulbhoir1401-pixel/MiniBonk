import { Router } from 'express';
import { createScore, getTopScores } from '../controllers/scoreController.js';
import { validateScorePayload } from '../middleware/validateScore.js';

const router = Router();
router.get('/', getTopScores);
router.post('/', validateScorePayload, createScore);

export default router;
