import "server-only"
import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"
import * as schema from "./schema"

/**
 * 서버 전용 DB 클라이언트 (Drizzle + postgres-js).
 * - Supabase "Transaction pooler" URL을 쓰므로 prepared statement를 끈다(prepare: false).
 * - 이 연결은 RLS를 우회한다. 접근 통제는 서버 코드(lib/action.ts, features/*)가 책임진다.
 * - 개발 중 HMR로 커넥션이 쌓이지 않도록 전역에 한 번만 만든다.
 */
const url = process.env.DATABASE_URL
if (!url && process.env.NEXT_PHASE !== "phase-production-build") {
  throw new Error("DATABASE_URL is required (see .env.example)")
}

const globalForDb = globalThis as unknown as { _sql?: ReturnType<typeof postgres> }
const client = (globalForDb._sql ??= postgres(url ?? "", { prepare: false }))

export const db = drizzle(client, { schema })

export type Db = typeof db
/** db.transaction 콜백의 인자 타입 — 트랜잭션 안에서 실행되는 헬퍼에 전달한다. */
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0]
