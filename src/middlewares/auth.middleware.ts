import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from 'jsonwebtoken';
import { AppError } from "../utils/AppError.js";

declare global { 
    namespace Express {
        interface Request {
            user?: { id: string };
        }
    }
}

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new AppError('กรุณาเข้าสู่ระบบก่อนทำรายการ', 401));
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
        return next(new AppError('รูปแบบ Token ไม่ถูกต้อง', 401));
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecret') as JwtPayload;
        req.user = { id: decoded.id }; 
        next();
    } catch (error) {
        return next(new AppError('Token ไม่ถูกต้องหรือหมดอายุ', 401));
    }
}

