import "server-only"
import { and, count, eq, gte } from "drizzle-orm"
import type { PgColumn, PgTable } from "drizzle-orm/pg-core"
import { db } from "@/db"
import { ActionError } from "@/lib/action"

export type RateLimit = { max: number; windowMinutes: number }

/**
 * 도배 방지: "최근 N분 동안 이 사용자가 만든 행이 max개 이상이면 거부".
 * 별도 인프라/테이블 없이 원본 테이블의 (작성자, 작성 시각) 인덱스를 그대로 쓴다.
 * 근사치다(동시 요청이 한도를 한두 개 넘길 수 있음) — 도배·남용 억제용이지 정확한 과금용이 아니다.
 * 트래픽이 커지면 Redis 기반 limiter(예: Upstash) 도입을 조사한다. (docs/decisions.md)
 */
export async function assertWithinRateLimit(args: {
  table: PgTable
  ownerColumn: PgColumn
  createdAtColumn: PgColumn
  ownerId: string
  limit: RateLimit
}) {
  const { table, ownerColumn, createdAtColumn, ownerId, limit } = args
  const since = new Date(Date.now() - limit.windowMinutes * 60_000)
  const [row] = await db
    .select({ value: count() })
    .from(table)
    .where(and(eq(ownerColumn, ownerId), gte(createdAtColumn, since)))

  if ((row?.value ?? 0) >= limit.max) {
    throw new ActionError("짧은 시간에 너무 많이 요청했습니다. 잠시 후 다시 시도해 주세요.")
  }
}
