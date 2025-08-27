import { PrismaService } from '../prisma/prisma.service';
import { UpdateMeDto } from './dto/update-me.dto';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    findById(id: number): Promise<{
        id: number;
        name: string;
        email: string;
        role: string;
    }>;
    updateMe(userId: number, dto: UpdateMeDto): Promise<{
        message: string;
        user: {
            id: number;
            name: string;
            email: string;
            role: string;
        };
    }>;
    getMe(userId: number): Promise<{
        id: number;
        name: string;
        email: string;
        role: string;
    }>;
}
