import type { Request, Response } from 'express';
import 'multer';
import { WalletService } from '../services/wallet.service.js';
import { catchAsync } from '../utils/catchAsync.js';
import { AppError } from '../utils/AppError.js';
import { SlipService } from '../services/slip.service.js';
import { prisma } from '../config/db.js';

interface MulterRequest extends Request {
    file?: Express.Multer.File;
}

export const handleDeposit = catchAsync(async (req: MulterRequest, res: Response) => {
    // const userId = req.user!.id;
    // const { amount, referenceId } = req.body;

    // const updatedWallet = await WalletService.depositMoney(userId, amount, referenceId);

    // res.status(200).json({
    //     success: true,
    //     message: 'เติมเงินสำเร็จ!',
    //     data: {
    //         newBalance: updatedWallet.balance
    //     }
    // });

    const userId = req.user!.id;

    const amount = parseFloat(req.body.amount);

    if (!req.file) {
        throw new AppError('กรุณาอัปโหลดไฟล์สลิป', 400);
    }

    if (isNaN(amount) || amount < 20) {
        throw new AppError('จำนวนเงินที่โอนมาจะต้องเป็นตัวเลขและไม่น้อยกว่า 20 บาท', 400);
    } 

    const updatedWallet = await SlipService.processSlipDeposit(userId, req.file.buffer, amount);

    res.status(200).json({
        success: true,
        message: 'ตรวจสอบสลิปและเติมเงินสำเร็จ!',
        data: {
            newBalance: updatedWallet.balance
        }
    });
});

export const getWallet = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user!.id;

    const wallet = await prisma.wallet.findUnique({ where: { userId } });
    if (!wallet) throw new AppError('ไม่พบกระเป๋าเงินของผู้ใช้', 404);

    res.status(200).json({
        success: true,
        data: { balance: wallet.balance }
    });
});