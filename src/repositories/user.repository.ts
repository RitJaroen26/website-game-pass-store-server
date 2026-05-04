import { PrismaClient } from "@prisma/client";
import { prisma } from '../config/db.js';

type TxClient = Omit<PrismaClient, "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends">;

export class UserRepositoy {
    static async findByEmail(email: string, tx: TxClient | PrismaClient = prisma) {
        return await tx.user.findUnique({ where: { email } });
    }

    static async createUserWithWallet(email: string, passwordHash: string, tx: TxClient | PrismaClient = prisma) {
        return await tx.user.create({
            data: {
                email,
                password: passwordHash,
                wallet: {
                    create: { balance: 0 }
                }
            },
            include: { wallet: true }
        });
    }
}