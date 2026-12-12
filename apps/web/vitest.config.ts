import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";
import react from "@vitejs/plugin-react";
import { configDefaults, defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  plugins: [react(), vanillaExtractPlugin()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
  test: {
    // vitest 4부터 dist가 기본 제외 목록에서 빠져서 빌드된 테스트까지 돌지 않도록 직접 뺀다.
    exclude: [...configDefaults.exclude, "**/dist/**"],
    // Node 25부터 내장 localStorage가 생겨 jsdom의 localStorage를 가린다(파일 경로 없이 쓰면 undefined).
    // 테스트 워커에서는 끄고 jsdom 것을 쓴다. 이 옵션 이름은 Node 22~26에서 모두 통한다.
    execArgv: ["--no-experimental-webstorage"],
    environment: "jsdom",
    globals: true,
    setupFiles: ["src/test/setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.test.{ts,tsx}",
        "src/**/*.css.ts",
        "src/test/**",
        "src/**/*.d.ts",
        "src/main.tsx",
        "src/router/**",
        "src/components/index.ts",
      ],
      thresholds: {
        lines: 40,
        functions: 40,
        branches: 35,
        statements: 40,
      },
    },
  }
});
