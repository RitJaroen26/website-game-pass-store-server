import type { Request, Response } from 'express';
import express from 'express';
import cors from 'cors';
import { AppError } from './utils/AppError.js';
import { errorHandler } from './middlewares/error.middleware.js';

// Import routes
import purchaseRoutes from './routes/purchase.routes.js';
import authRoutes from './routes/auth.routes.js';
import walletRoutes from './routes/wallet.routes.js';
import orderRoutes from './routes/order.route.js';

const app = express();
app.use(cors());
const PORT = 4000;

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/purchase', purchaseRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/orders', orderRoutes);

// app.get('/', (req: Request, res: Response) => {
//   res.send('สวัสดีครับ! ตอนนี้เรากำลังรัน Express.js ด้วย TypeScript 🚀');
// });


app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});