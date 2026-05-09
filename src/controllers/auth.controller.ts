import type { Request, Response } from 'express';
import { AuthService } from '../services/auth.service.js';
import { catchAsync } from '../utils/catchAsync.js';

export const register = catchAsync(async (req: Request, res: Response) => {
    const { email, username, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'กรุณากรอกอีเมลและรหัสผ่าน' });

    if (!email || !username || !password) {
        return res.status(400).json({ message: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
    }

    const newDisplayId = `GL-${Math.floor(100000 + Math.random() * 900000)}`;

    const user = await AuthService.register(email, username, password, newDisplayId);

    res.status(201).json({
        success: true,
        message: 'สมัครสมาชิกสำเร็จ',
        // data: {
        //     userId: user.id,
        //     email: user.email
        // }
        data: {
            user: {
                id: user.id,
                displayId: user.displayId,
                email: user.email,
                username: user.username,
                role: user.role,
                tier: user.tier
            }
        }
    });
});

export const login = catchAsync(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'กรุณากรอกอีเมลและรหัสผ่าน' });

    const { user, token } = await AuthService.login(email, password);

    res.status(200).json({
        success: true,
        message: 'เข้าสู่ระบบสำเร็จ',
        // data: {
        //     userId: user.id,
        //     email: user.email,
        //     token
        // }
        data: {
            token,
            user: {
                id: user.id,
                displayId: user.displayId,
                email: user.email,
                username: user.username,
                role: user.role,
                tier: user.tier,
                avatarUrl: user.avatarUrl,
                isVarified: user.isVerified,
            }
        }
    });
});