import type { Request, Response } from 'express';
import 'multer';
import { WalletService } from '../services/wallet.service.js';
import { catchAsync } from '../utils/catchAsync.js';
import { AppError } from '../utils/AppError.js';
import { SlipService } from '../services/slip.service.js';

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

    if (!req.file) {
        throw new AppError('กรุณาอัปโหลดไฟล์สลิป', 400);
    }

    const updatedWallet = await SlipService.processSlipDeposit(userId, req.file.buffer);

    res.status(200).json({
        success: true,
        message: 'ตรวจสอบสลิปและเติมเงินสำเร็จ!',
        data: {
            newBalance: updatedWallet.balance
        }
    });
});