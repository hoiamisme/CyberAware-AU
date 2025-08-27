import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
export declare class AuthService {
    private prisma;
    private jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    register(email: string, password: string, name: string): Promise<{
        message: string;
        user: {
            id: number;
            email: string;
            name: string;
        };
    }>;
    login(email: string, password: string): Promise<{
        access_token: string;
    }>;
    getProfile(userId: number): Promise<{
        id: number;
        name: string;
        email: string;
        role: string;
    }>;
}
