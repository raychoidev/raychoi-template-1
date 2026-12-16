import { ESLint } from "eslint"
import { describe, expect, it } from "vitest"

/**
 * "구조 철학을 린트로 강제한다"는 약속 자체를 테스트한다.
 * 규칙이 느슨해지거나 글롭 경로가 어긋나 조용히 꺼지는 것을 막는다.
 */
const eslint = new ESLint({ cwd: process.cwd() })

async function violations(filePath: string, code: string) {
  const [result] = await eslint.lintText(code, { filePath })
  return result!.messages.filter((m) => m.ruleId === "no-restricted-imports")
}

describe("UI 계층은 데이터 소스를 import할 수 없다", () => {
  const forbidden = [
    ['import { db } from "@/db"', "DB"],
    ['import { eq } from "drizzle-orm"', "drizzle-orm"],
    ['import { getViewer } from "@/lib/auth/session"', "세션"],
    ['import { createClient } from "@/lib/supabase/server"', "서버 Supabase"],
    ['import { listPosts } from "@/features/posts/queries"', "queries"],
    ['import { listPosts } from "../queries"', "상대경로 queries"],
  ] as const

  for (const dir of ["components/x.tsx", "hooks/use-x.ts", "features/posts/components/x.tsx"]) {
    for (const [statement, label] of forbidden) {
      it(`${dir} → ${label}`, async () => {
        expect(await violations(dir, `${statement}\nexport const x = 1\n`)).not.toHaveLength(0)
      })
    }
  }

  it("허용: actions, 다른 feature의 컴포넌트, 타입", async () => {
    const code = [
      'import { createPost } from "../actions"',
      'import { ReportButton } from "@/features/reports/components/report-button"',
      'import type { PostSummary } from "../types"',
      "export const x = [createPost, ReportButton]",
    ].join("\n")
    expect(await violations("features/posts/components/x.tsx", code)).toHaveLength(0)
  })
})

describe("feature 간 결합", () => {
  it("다른 feature의 queries/actions를 직접 import할 수 없다", async () => {
    const code = 'import { createComment } from "@/features/comments/actions"\nexport const x = createComment\n'
    expect(await violations("features/posts/queries.ts", code)).not.toHaveLength(0)
  })

  it("app/ 에서는 모두 조합할 수 있다", async () => {
    const code = [
      'import { listPosts } from "@/features/posts/queries"',
      'import { db } from "@/db"',
      "export const x = [listPosts, db]",
    ].join("\n")
    expect(await violations("app/page.tsx", code)).toHaveLength(0)
  })
})
