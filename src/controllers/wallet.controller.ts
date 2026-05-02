import type { Request, Response } from 'express';
import { WalletService } from '../services/wallet.service.js';
import { catchAsync } from '../utils/catchAsync.js';

export const handleDeposit = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const { amount, referenceId } = req.body;

    const updatedWallet = await WalletService.depositMoney(userId, amount, referenceId);

    res.status(200).json({
        success: true,
        message: 'เติมเงินสำเร็จ!',
        data: {
            newBalance: updatedWallet.balance
        }
    });
});