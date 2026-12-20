import { Router } from 'express';
import { getUpgrades } from '../controllers/upgradeController.js';

const router = Router();
router.get('/', getUpgrades);

export default router;
