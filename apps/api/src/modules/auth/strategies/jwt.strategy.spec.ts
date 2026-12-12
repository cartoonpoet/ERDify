import { describe, it, expect } from "vitest";
import { UnauthorizedException } from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import { JwtStrategy, toAccessPayload } from "./jwt.strategy";

describe("toAccessPayload", () => {
  it("로그인 토큰(sub, email)은 그대로 돌려준다", () => {
    const payload = { sub: "user-1", email: "a@b.com", iat: 1, exp: 2 };
    expect(toAccessPayload(payload)).toBe(payload);
  });

  it.each([
    ["이메일 인증 토큰", { purpose: "email-verification", email: "a@b.com" }],
    ["비밀번호 재설정 토큰", { sub: "user-1", purpose: "password-reset" }],
    ["소셜 온보딩 토큰", { sub: "user-1", email: "a@b.com", purpose: "social-onboard" }],
    ["sub가 없는 토큰", { email: "a@b.com" }],
    ["sub가 빈 문자열인 토큰", { sub: "", email: "a@b.com" }],
    ["sub가 문자열이 아닌 토큰", { sub: 1, email: "a@b.com" }],
    ["email이 없는 토큰", { sub: "user-1" }],
    ["객체가 아닌 값", "user-1"],
    ["null", null],
  ])("%s은 거부한다", (_label, payload) => {
    expect(toAccessPayload(payload)).toBeNull();
  });
});

describe("JwtStrategy.validate", () => {
  const strategy = new JwtStrategy({ get: () => "test-secret" } as unknown as ConfigService);

  it("로그인 토큰이면 payload를 req.user로 넘긴다", () => {
    expect(strategy.validate({ sub: "user-1", email: "a@b.com" })).toEqual({ sub: "user-1", email: "a@b.com" });
  });

  it("이메일 인증 토큰이면 401로 막는다", () => {
    expect(() => strategy.validate({ purpose: "email-verification", email: "a@b.com" })).toThrow(UnauthorizedException);
  });
});
