import { Router } from 'express';
import { getWallet, handleDeposit } from '../controllers/wallet.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import multer from 'multer';

const router = Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 } 
});

// router.post('/deposit', requireAuth, handleDeposit);
router.get('/', requireAuth, getWallet);
router.post('/deposit-slip', requireAuth, upload.single('slipImage'), handleDeposit);

export default router;