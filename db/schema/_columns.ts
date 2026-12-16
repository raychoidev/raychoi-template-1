import { timestamp } from "drizzle-orm/pg-core"

/** 모든 테이블 공통 타임스탬프. updatedAt은 Drizzle update 시 자동 갱신된다. */
export const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
}
