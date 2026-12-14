import type { Request, Response } from "express";
import { AuthService } from "./auth.service";
import type { AuthUser } from "./auth.types";
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    private setCookies;
    login(body: unknown, res: Response): Promise<{
        user: AuthUser;
    }>;
    refresh(req: Request, res: Response): Promise<{
        user: AuthUser;
    }>;
    logout(res: Response): Promise<{
        ok: boolean;
    }>;
    me(req: Request & {
        user: AuthUser;
    }): {
        user: Express.User & AuthUser;
    };
}
