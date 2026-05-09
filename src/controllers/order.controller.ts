import type { Request, Response } from 'express';
import { OrderService } from '../services/order.service.js';
import { catchAsync } from '../utils/catchAsync.js';

export const getMyOrders = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user!.id;

    const orders = await OrderService.getUserOrderHistory(userId);

    res.status(200).json({
        success: true,
        message: 'ดึงประวัติการสั่งซื้อสำเร็จ',
        data: orders
    });
});