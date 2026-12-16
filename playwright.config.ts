import { defineConfig } from "@playwright/test"

const APP_PORT = 3100
const AUTH_PORT = 54321
const databaseUrl = process.env.E2E_DATABASE_URL ?? process.env.TEST_DATABASE_URL ?? ""

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.spec.ts",
  globalSetup: "./e2e/global-setup.ts",
  // 시나리오가 하나의 DB 상태를 이어서 쓰므로 순차 실행한다.
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${APP_PORT}`,
    trace: "off",
    // 시스템에 이미 설치된 Chromium을 쓰고 싶을 때(`pnpm exec playwright install` 없이): PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined },
  },
  webServer: [
    { command: "node e2e/support/mock-auth-server.mjs", port: AUTH_PORT, reuseExistingServer: !process.env.CI },
    {
      // 운영과 같은 빌드로 검증한다(dev 서버는 HMR 로그·지연 컴파일로 결과가 흔들린다).
      command: `pnpm exec next build && pnpm exec next start -p ${APP_PORT}`,
      port: APP_PORT,
      timeout: 300_000,
      reuseExistingServer: false,
      env: {
        DATABASE_URL: databaseUrl,
        NEXT_PUBLIC_SUPABASE_URL: `http://localhost:${AUTH_PORT}`,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "e2e-publishable-key",
        NEXT_PUBLIC_SITE_URL: `http://localhost:${APP_PORT}`,
        ADDITIONAL_ALLOWED_ORIGINS: `localhost:${APP_PORT}`,
      },
    },
  ],
})
