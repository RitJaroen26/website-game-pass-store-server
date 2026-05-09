import { Router } from 'express';
import { getMyOrders } from '../controllers/order.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js'; // สมมติว่าไฟล์ middleware ชื่อ auth.middleware.ts

const router = Router();

router.get('/my-orders', requireAuth, getMyOrders);

export default router;