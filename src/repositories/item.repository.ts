import { PrismaClient } from "@prisma/client";
import { prisma } from '../config/db.js';

export class ItemRepository {
    static async getActiveItemById(id: string) {
        return await prisma.gameItem.findFirst({
            where: { id, isActive: true }
        });
    }
}