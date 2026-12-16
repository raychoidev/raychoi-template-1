import { readFileSync } from "node:fs"
import path from "node:path"
import { drizzle } from "drizzle-orm/postgres-js"
import { migrate } from "drizzle-orm/postgres-js/migrator"
import postgres from "postgres"

const root = path.resolve(import.meta.dirname, "..")

/**
 * 일회용 DB를 초기 상태로 만든다: 스키마 삭제 → Supabase auth 스텁 → 실제 마이그레이션(가입 트리거 포함) 적용.
 * 스키마를 통째로 지우므로 DB 이름에 "test"가 들어간 경우에만 실행한다.
 */
export async function resetDatabase(url: string) {
  if (!/test/i.test(new URL(url).pathname)) {
    throw new Error("테스트 DB의 이름에 'test'가 포함되어야 합니다. (스키마를 초기화합니다)")
  }

  const sql = postgres(url, { max: 1, onnotice: () => {} })
  try {
    await sql.unsafe(
      "drop schema if exists public cascade; drop schema if exists drizzle cascade; drop schema if exists auth cascade; create schema public;",
    )
    await sql.unsafe(readFileSync(path.join(root, "tests/stub-supabase-auth.sql"), "utf8"))
    await migrate(drizzle(sql), { migrationsFolder: path.join(root, "db/migrations") })
  } finally {
    await sql.end()
  }
}
