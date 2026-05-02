import type { Request, Response } from 'express';
import { AuthService } from '../services/auth.service.js';
import { catchAsync } from '../utils/catchAsync.js';

export const register = catchAsync(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'กรุณากรอกอีเมลและรหัสผ่าน' });

    const user = await AuthService.register(email, password);

    res.status(201).json({
        success: true,
        message: 'สมัครสมาชิกสำเร็จ',
        data: {
            userId: user.id,
            email: user.email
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
        data: {
            userId: user.id,
            email: user.email,
            token
        }
    });
});