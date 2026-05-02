import { prisma } from "../config/db.js";
import { AppError } from "../utils/AppError.js";
import { WalletRepository } from "../repositories/wallet.repository.js";
import { ItemRepository } from "../repositories/item.repository.js";

export class PurchaseService {
    static async butItem(userId: string, itemId: string) {
        const item = await ItemRepository.getActiveItemById(itemId);
        if (!item) throw new AppError('ไม่พบสินค้า หรือสินค้านี้ถูกปิดการขายไปแล้ว', 404);
        if (item.stock === 0) throw new AppError('สินค้าหมดชั่วคราว', 400);

        return await prisma.$transaction(async (tx) => {
            const wallet = await WalletRepository.getByUserId(userId, tx);
            if (!wallet) throw new AppError('ไม่พบข้อมูลกระเป๋าเงินของผู้ใช้', 404);

            if (Number(wallet.balance) < Number(item.price)) {
                throw new AppError('ยอดเงินในกระป๋าไม่เพียงพอ', 400);
            }

            const updateResult = await WalletRepository.deductBalanceSafety(wallet.id, wallet.version, item.price, tx);

            if (updateResult.count === 0) {
                throw new AppError('ระบบกำลังประมวลผลรายการอื่นอยู่ กรุณาลองใหม่อีกครั้ง', 409);
            }

            const order = await tx.order.create({
                data: {
                    userId,
                    itemId,
                    amount: item.price,
                    status: 'SUCCESS'
                }
            });

            await tx.walletLedger.create({
                data: {
                    walletId: wallet.id,
                    type: 'PURCHASE',
                    amount: -Number(item.price),
                    balanceAfter: Number(wallet.balance) - Number(item.price),
                    referenceId: order.id,
                    description: `ซื้อสินค้า: ${item.name}`
                }
            });

            if (item.stock > 0) {
                await tx.gameItem.update({
                    where: { id: item.id },
                    data: { stock: { decrement: 1 } }
                })
            }
        })
    }
}