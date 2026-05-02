import type { Request, Response } from 'express';
import { WalletService } from '../services/wallet.service.js'; 
import { catchAsync } from '../utils/catchAsync.js';

export const promptpayWebhook = catchAsync(async (req: Request, res: Response) => {
    const { amount, referenceId, userId, status } = req.body;

    if (status !== 'SUCCESS') {
        return res.status(400).json({ message: 'รายการยังไม่สำเร็จ' });
    }

    // ป้องกันการยิง Webhook ปลอม (ปกติ Payment Gateway จะมี Signature ให้ตรวจสอบ)
    // verifySignature(req.headers['x-signature'], req.body); 

    const updatedWallet = await WalletService.depositMoney(userId, Number(amount), referenceId);

    res.status(200).json({ message: 'รับทราบการชำระเงินเรียบร้อย', balance: updatedWallet.balance });
});