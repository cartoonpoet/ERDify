import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // vitest 4부터 dist가 기본 제외 목록에서 빠져서 빌드된 테스트까지 돌지 않도록 직접 뺀다.
    exclude: [...configDefaults.exclude, "**/dist/**"],
    environment: "jsdom",
    globals: true,
    setupFiles: ["src/test/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      reportsDirectory: "coverage",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.{ts,tsx}", "src/**/*.d.ts", "src/test/**"],
    },
  }
});
