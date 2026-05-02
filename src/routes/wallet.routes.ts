import { Router } from 'express';
import { handleDeposit } from '../controllers/wallet.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = Router();
router.post('/deposit', requireAuth, handleDeposit);

export default router;