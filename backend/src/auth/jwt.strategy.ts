import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import type { Request } from "express";
import type { AuthUser } from "./auth.types";

function cookieExtractor(req: Request): string | null {
  if (req && req.cookies && req.cookies["upfsda_access_token"]) {
    return req.cookies["upfsda_access_token"];
  }
  return null;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        cookieExtractor,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey:
        process.env.JWT_SECRET || "kodeeslabs-upfsda-dev-secret-2026",
    });
  }

  async validate(payload: AuthUser): Promise<AuthUser> {
    return {
      userId: payload.userId,
      email: payload.email,
      name: payload.name,
      role: payload.role,
      tenantId: payload.tenantId ?? null,
    };
  }
}
