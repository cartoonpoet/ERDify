import { configDefaults, defineConfig } from "vitest/config";
import swc from "unplugin-swc";

export default defineConfig({
  plugins: [
    swc.vite({
      jsc: {
        parser: { syntax: "typescript", decorators: true },
        transform: { legacyDecorator: true, decoratorMetadata: true }
      }
    })
  ],
  test: {
    // vitest 4부터 dist가 기본 제외 목록에서 빠져서 빌드된 테스트까지 돌지 않도록 직접 뺀다.
    exclude: [...configDefaults.exclude, "**/dist/**"],
    globals: true,
    environment: "node",
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      reportsDirectory: "coverage",
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.spec.ts", "src/**/*.d.ts", "src/main.ts"],
    },
  }
});
