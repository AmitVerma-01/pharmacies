import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import type { Request, Response } from "express";
import { z } from "zod";
import { AuthService } from "./auth.service";
import type { AuthUser } from "./auth.types";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private setCookies(res: Response, accessToken: string, refreshToken: string) {
    const isProd = process.env.NODE_ENV === "production";
    res.cookie("upfsda_access_token", accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: 2 * 60 * 60 * 1000,
    });
    res.cookie("upfsda_refresh_token", refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }

  @Post("login")
  async login(
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response
  ) {
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException("Valid email and password are required.");
    }
    const result = await this.authService.login(
      parsed.data.email,
      parsed.data.password
    );
    this.setCookies(res, result.accessToken, result.refreshToken);
    return { user: result.user };
  }

  @Post("refresh")
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ) {
    const rawRefresh = req.cookies?.["upfsda_refresh_token"];
    if (!rawRefresh) {
      throw new UnauthorizedException("No refresh token");
    }
    const result = await this.authService.refresh(rawRefresh);
    this.setCookies(res, result.accessToken, result.refreshToken);
    return { user: result.user };
  }

  @Post("logout")
  async logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie("upfsda_access_token", { path: "/" });
    res.clearCookie("upfsda_refresh_token", { path: "/" });
    return { ok: true };
  }

  @Get("me")
  @UseGuards(AuthGuard("jwt"))
  me(@Req() req: Request & { user: AuthUser }) {
    return { user: req.user };
  }
}
