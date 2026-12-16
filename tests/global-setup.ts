import { readFileSync } from "node:fs"
import path from "node:path"
import { drizzle } from "drizzle-orm/postgres-js"
import { migrate } from "drizzle-orm/postgres-js/migrator"
import postgres from "postgres"

/**
 * DB 통합 테스트 준비. TEST_DATABASE_URL이 없으면 아무것도 하지 않고, 통합 테스트는 skip된다.
 * 매 실행마다 스키마를 비우고 → Supabase auth 스텁 → 실제 마이그레이션을 적용한다.
 * (마이그레이션 SQL과 가입 트리거까지 함께 검증된다)
 */
export default async function setup() {
  const url = process.env.TEST_DATABASE_URL
  if (!url) return

  // 스키마를 통째로 지우므로, 이름에 "test"가 들어간 DB에서만 실행한다.
  if (!/test/i.test(new URL(url).pathname)) {
    throw new Error("TEST_DATABASE_URL의 데이터베이스 이름에 'test'가 포함되어야 합니다. (스키마를 초기화합니다)")
  }

  const sql = postgres(url, { max: 1, onnotice: () => {} })
  try {
    await sql.unsafe(
      "drop schema if exists public cascade; drop schema if exists drizzle cascade; drop schema if exists auth cascade; create schema public;",
    )
    await sql.unsafe(readFileSync(path.resolve(import.meta.dirname, "stub-supabase-auth.sql"), "utf8"))
    await migrate(drizzle(sql), { migrationsFolder: path.resolve(import.meta.dirname, "../db/migrations") })
  } finally {
    await sql.end()
  }
}
