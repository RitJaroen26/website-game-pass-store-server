import { prisma } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export class AuthService {
    static async register(email: string, password: string) {
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) throw new AppError('อีเมลนี้ถูกใช้งานแล้ว', 400);

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    email,
                    password: hashedPassword,
                    wallet: {
                        create: { balance: 0 }
                    }
                },
                include: { wallet: true }
            });
            return user;
        });

        return newUser;
    }

    static async login(email: string, password: string) {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) throw new AppError('อีเมลหรือรหัสผ่านไม่ถูกต้อง', 401);

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) throw new AppError('อีเมลหรือรหัสผ่านไม่ถูกต้อง', 401);

        const token = jwt.sign(
            { id: user.id },
            process.env.JWT_SECRET || 'supersecret',
            { expiresIn: '1d' }
        );

        return { user, token };
    }
}