import { PrismaClient } from "@prisma/client";
import { prisma } from '../config/db.js';

type TxClient = Omit<PrismaClient, "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends">;

export class UserRepository {
    static async findByEmail(email: string, tx: TxClient | PrismaClient = prisma) {
        return await tx.user.findUnique({ where: { email } });
    }

    static async createUserWithWallet(email: string, username: string, passwordHash: string, displayId: string, tx: TxClient | PrismaClient = prisma) {
        return await tx.user.create({
            data: {
                email,
                username,
                password: passwordHash,
                displayId: displayId,
                wallet: {
                    create: { balance: 0 }
                }
            },
            include: { wallet: true }
        });
    }

    static async updateLastLogin(id: string, tx: TxClient | PrismaClient = prisma) {
        return await tx.user.update({
            where: { id },
            data: { lastLoginAt: new Date() }
        });
    }
}