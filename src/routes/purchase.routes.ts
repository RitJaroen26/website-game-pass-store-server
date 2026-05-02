import { Router } from "express";
import { processPuchase } from "../controllers/purchase.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router = Router();

router.post('/buy', requireAuth, processPuchase);

export default router;