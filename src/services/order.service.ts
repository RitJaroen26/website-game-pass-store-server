import { prisma } from '../config/db.js';

export class OrderService {
    static async getUserOrderHistory(userId: string, limit: number = 20) {
        const orders = await prisma.order.findMany({
            where: { 
                userId: userId 
            },
            orderBy: { 
                createdAt: 'desc' 
            },
            include: {
                item: {
                    select: { name: true }
                }
            },
            take: limit
        });

        return orders;
    }
}