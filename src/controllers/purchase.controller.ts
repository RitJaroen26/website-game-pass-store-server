import type { Request, Response } from "express";
import { PurchaseService } from "../services/purchase.service.js";
import { catchAsync } from "../utils/catchAsync.js";

export const processPuchase = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { itemId } = req.body;

    if (!itemId) {
        return res.status(400).json({ success: false, message: 'กรุณาระบุรหัสสินค้า (itemId)' });
    }

    const order = await PurchaseService.butItem(userId, itemId);

    res.status(200).json({
        success: true,
        message: 'ทำรายการสำเร็จ',
        data: order
    });
});