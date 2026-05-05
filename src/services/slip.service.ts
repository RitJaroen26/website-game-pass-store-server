import { prisma } from "../config/db.js";
import { AppError } from "../utils/AppError.js";

export class SlipService {
    private static async verifyWithExternalAPI(fileBuffer: Buffer, expectedAmount: number) {
        // const formData = new FormData();
        // const blob = new Blob([new Uint8Array(fileBuffer)], { type: 'image/jpeg' });
        // formData.append('files', blob, 'slip.jpg');

        // try {
        //     const response = await fetch('')
        // } catch (error) {

        // }

        console.log("กำลังจำลองการตรวจสลิป...");

        // จำลองให้ระบบหน่วงเวลา 1.5 วินาที (ให้ดูสมจริงเหมือนกำลังโหลด API)
        await new Promise(resolve => setTimeout(resolve, 1500));

        // สมมติว่านี่คือสลิปของจริงที่อ่านค่าได้สำเร็จ
        const MY_PROMPTPAY = process.env.MY_PROMPTPAY || '0812345678';

        return {
            transRef: "MOCK_REF_" + Date.now(), // จำลองเลขสลิปไม่ซ้ำกัน
            amount: expectedAmount, // สมมติว่าลูกค้าโอนมา 100 บาท (แก้ตัวเลขเทสได้เลย)
            receiver: {
                proxy: {
                    value: MY_PROMPTPAY // จำลองว่าโอนเข้าเบอร์เราถูกต้อง
                }
            }
        };
    }

    static async processSlipDeposit(userId: string, fileBuffer: Buffer, amount: number) {
        const slipData = await this.verifyWithExternalAPI(fileBuffer, amount);

        const transRef = slipData.transRef;
        const slipAmount = slipData.amount;
        const receiver = slipData.receiver.proxy.value;

        const MY_PROMPTPAY = process.env.MY_PROMPTPAY || '0812345678';
        
        if (receiver !== MY_PROMPTPAY) {
            throw new AppError('สลิปนี้ไม่ได้โอนเงินเข้าบัญชีของทางร้าน', 400);
        }

        if (slipAmount !== amount) {
            throw new AppError(`ยอดเงินโอนในสลิป (${slipAmount}) ไม่ตรงกับที่ระบุ (${amount})`, 400);
        }

        return await prisma.$transaction(async (tx) => {
            const existingSlip = await tx.walletLedger.findFirst({
                where: { referenceId: transRef }
            });
            if (existingSlip) {
                throw new AppError('สลิปโอนเงินนี้ถูกใช้งานไปแล้ว', 400);
            }

            const wallet = await tx.wallet.findUnique({ where: { userId} });
            if (!wallet) {
                throw new AppError('ไม่พบกระเป๋าเงินของผู้ใช้', 404);
            }

            const updatedWallet = await tx.wallet.update({
                where: { id: wallet.id },
                data: {
                    balance: { increment: amount }
                }
            });

            await tx.walletLedger.create({
                data: {
                    walletId: wallet.id,
                    type: 'DEPOSIT',
                    amount: amount,
                    balanceAfter: updatedWallet.balance,
                    referenceId: transRef,
                    description: `เติมเงินผ่านสลิปสำเร็จ`
                }
            });

            return updatedWallet;
        });
    }
}