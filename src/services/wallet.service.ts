import { prisma } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { WalletRepository } from '../repositories/wallet.repository.js';

export class WalletService {
    static async depositMoney(userId: string, amount: number, referenceId: string) {
        if (amount <= 0) throw new AppError('จำนวนเงินไม่ถูกต้อง', 400);

        return await prisma.$transaction(async (tx) => {
            const wallet = await tx.wallet.findUnique({ where: { userId } });
            if (!wallet) throw new AppError('ไม่พบกระเป๋าเงิน', 404);

            const updatedWallet = await tx.wallet.update({
                where: { id: wallet.id },
                data: { balance: { increment: amount } }
            });

            await tx.walletLedger.create({
                data: {
                    walletId: wallet.id,
                    type: 'DEPOSIT',
                    amount: amount,
                    balanceAfter: updatedWallet.balance,
                    referenceId: referenceId,
                    description: `เติมเงินเข้าสู่ระบบจำนวน ฿${amount}`
                }
            });

            return updatedWallet;
        });
    }
}