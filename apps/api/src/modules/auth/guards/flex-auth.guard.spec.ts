import { describe, it, expect, vi } from "vitest";
import { UnauthorizedException, type ExecutionContext } from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import type { JwtService } from "@nestjs/jwt";
import type { AuthService } from "../auth.service";
import { FlexAuthGuard } from "./flex-auth.guard";

const makeContext = (req: Record<string, unknown>): ExecutionContext =>
  ({ switchToHttp: () => ({ getRequest: () => req }) }) as unknown as ExecutionContext;

const makeGuard = (payload: unknown) => {
  const jwtService = { verify: vi.fn().mockReturnValue(payload) } as unknown as JwtService;
  const configService = { get: vi.fn().mockReturnValue("test-secret") } as unknown as ConfigService;
  const authService = { validateApiKey: vi.fn() } as unknown as AuthService;
  return new FlexAuthGuard(jwtService, configService, authService);
};

describe("FlexAuthGuard", () => {
  it("쿠키의 로그인 토큰이면 통과시키고 req.user를 채운다", async () => {
    const req: Record<string, unknown> = { cookies: { access_token: "t" }, headers: {} };
    await expect(makeGuard({ sub: "user-1", email: "a@b.com" }).canActivate(makeContext(req))).resolves.toBe(true);
    expect(req["user"]).toEqual({ sub: "user-1", email: "a@b.com" });
  });

  it.each([
    ["쿠키", { cookies: { access_token: "t" }, headers: {} }],
    ["Bearer 헤더", { headers: { authorization: "Bearer t" } }],
  ])("%s로 온 이메일 인증 토큰은 401로 막는다", async (_label, req) => {
    const guard = makeGuard({ purpose: "email-verification", email: "a@b.com" });
    await expect(guard.canActivate(makeContext(req))).rejects.toThrow(UnauthorizedException);
    expect((req as Record<string, unknown>)["user"]).toBeUndefined();
  });

  it("비밀번호 재설정 토큰은 sub가 있어도 401로 막는다", async () => {
    const guard = makeGuard({ sub: "user-1", purpose: "password-reset" });
    await expect(guard.canActivate(makeContext({ headers: { authorization: "Bearer t" } }))).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
