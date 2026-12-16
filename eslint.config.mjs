import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"
import prettier from "eslint-config-prettier/flat"

/**
 * 이 프로젝트의 "구조 철학"을 린트로 강제한다. (문서 .claude/GUIDELINES.md · .claude/architecture.md 참고)
 *
 *  1. UI 계층은 데이터 소스를 모른다.
 *     components/, hooks/, features/<x>/components/ 는 DB·Drizzle·Supabase 서버 클라이언트·queries를 import 할 수 없다.
 *     데이터는 page(app/)가 가져와 props로 내려준다. 쓰기는 Server Action(`actions`)을 호출한다.
 *  2. 파일은 3초 안에 파악되는 크기를 유지한다. (경고)
 *  3. features끼리는 서로의 queries/actions 내부를 건드리지 않는다. (UI 컴포넌트·types·constants만 공유)
 */

const DATA_SOURCE_PATTERNS = [
  {
    group: ["@/db", "@/db/*"],
    message: "UI 계층에서 DB를 직접 import하지 마세요. page(app/)에서 가져와 props로 전달하세요.",
  },
  { group: ["drizzle-orm", "drizzle-orm/*", "postgres"], message: "UI 계층에서 DB 라이브러리를 직접 쓰지 마세요." },
  {
    group: ["@/lib/supabase/server", "@/lib/supabase/proxy"],
    message: "서버 전용 Supabase 클라이언트는 UI 계층에서 import할 수 없습니다.",
  },
  {
    group: ["@/lib/auth/session", "@/lib/auth/guards"],
    message: "세션 조회는 page(app/)에서 하고 props로 전달하세요.",
  },
  {
    group: ["**/queries", "@/features/*/queries"],
    message: "읽기 쿼리는 page(app/)에서 호출하세요. UI 컴포넌트는 props만 받습니다.",
  },
  { group: ["server-only"], message: "UI 계층 파일은 서버 전용 모듈이 될 수 없습니다." },
]

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  globalIgnores([".next/**", "out/**", "node_modules/**", "next-env.d.ts", "db/migrations/**"]),
  {
    rules: {
      "max-lines": ["warn", { max: 250, skipBlankLines: true, skipComments: true }],
      "@typescript-eslint/consistent-type-imports": ["warn", { fixStyle: "inline-type-imports" }],
    },
  },
  {
    // 규칙 1: UI 계층의 데이터 소스 접근 금지
    files: ["components/**/*.{ts,tsx}", "hooks/**/*.{ts,tsx}", "features/*/components/**/*.{ts,tsx}"],
    rules: { "no-restricted-imports": ["error", { patterns: DATA_SOURCE_PATTERNS }] },
  },
  {
    // 규칙 3: feature 간 결합은 UI·types·constants까지만. 다른 feature의 queries/actions는 import하지 않는다.
    // (같은 feature 안에서는 상대 경로(./queries)를 쓰므로 이 패턴에 걸리지 않는다)
    files: ["features/**/*.{ts,tsx}"],
    ignores: ["features/*/components/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/features/*/queries", "@/features/*/actions"],
              message: "다른 feature의 queries/actions를 직접 import하지 마세요. page(app/)에서 조합하세요.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["**/*.test.{ts,tsx}", "tests/**"],
    rules: { "max-lines": "off" },
  },
])
