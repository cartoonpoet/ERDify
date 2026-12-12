import type { Request } from "express";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";

export interface JwtPayload {
  sub: string;
  email: string;
}

const cookieExtractor = (req: Request): string | null =>
  (req?.cookies as Record<string, string> | undefined)?.["access_token"] ?? null;

/**
 * 로그인 토큰일 때만 payload를 돌려준다.
 * 이메일 인증·비밀번호 재설정 토큰도 같은 JWT_SECRET으로 서명되므로, purpose가 붙었거나
 * sub가 없는 토큰을 여기서 거르지 않으면 로그인 토큰처럼 인증을 통과한다.
 */
export const toAccessPayload = (payload: unknown): JwtPayload | null => {
  if (typeof payload !== "object" || payload === null) return null;
  const { sub, email, purpose } = payload as Record<string, unknown>;
  if (purpose !== undefined) return null;
  if (typeof sub !== "string" || sub === "" || typeof email !== "string") return null;
  return payload as JwtPayload;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    const secret = configService.get<string>("JWT_SECRET");
    if (!secret) throw new Error("JWT_SECRET environment variable is required");
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        cookieExtractor,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  validate(payload: unknown): JwtPayload {
    const user = toAccessPayload(payload);
    if (!user) throw new UnauthorizedException();
    return user;
  }
}
