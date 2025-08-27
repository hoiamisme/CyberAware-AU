import { UsersService } from './users.service';
import { UpdateMeDto } from './dto/update-me.dto';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    getMe(req: any): Promise<{
        id: number;
        name: string;
        email: string;
        role: string;
    }>;
    updateMe(req: any, dto: UpdateMeDto): Promise<{
        message: string;
        user: {
            id: number;
            name: string;
            email: string;
            role: string;
        };
    }>;
}
