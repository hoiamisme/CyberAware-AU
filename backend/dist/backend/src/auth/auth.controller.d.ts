import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
export declare class AuthController {
    private auth;
    constructor(auth: AuthService);
    register(dto: RegisterDto): Promise<{
        message: string;
        user: {
            message: string;
            user: {
                id: number;
                email: string;
                name: string;
            };
        };
    }>;
    login(dto: LoginDto): Promise<{
        access_token: string;
    }>;
    profile(req: any): Promise<{
        id: number;
        name: string;
        email: string;
        role: string;
    }>;
}
