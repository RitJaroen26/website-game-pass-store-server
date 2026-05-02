import { Prisma, PrismaClient } from '@prisma/client';
import { prisma } from '../config/db.js';

type TxClient = Omit<PrismaClient, "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends">;

export class WalletRepository {
    static async getByUserId(userId: string, tx: TxClient | PrismaClient = prisma) {
        return await tx.wallet.findUnique({ where: { userId } });
    }

    static async deductBalanceSafety(walletId: string, currentVersion: number, amount: Prisma.Decimal, tx: TxClient) {
        return await tx.wallet.updateMany({
            where: {
                id: walletId,
                version: currentVersion
            },
            data: {
                balance: { decrement: amount },
                version: { increment: 1 }
            }
        });
    }
}