import { sql } from "drizzle-orm"
import { check, index, pgEnum, pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core"
import { REPORT_REASONS, REPORT_STATUSES } from "../../features/reports/constants"
import { comments } from "./comments"
import { posts } from "./posts"
import { profiles } from "./profiles"

export const reportReason = pgEnum("report_reason", REPORT_REASONS)
export const reportStatus = pgEnum("report_status", REPORT_STATUSES)

/**
 * 신고. 대상마다 nullable FK 컬럼을 두고 "정확히 하나만 채움"을 check로 강제한다.
 * (polymorphic target_type/target_id 방식은 FK·cascade가 없어 고아 데이터가 생긴다.)
 * 신고 가능한 대상을 늘리려면: FK 컬럼 추가 → check/unique 갱신 → features/reports 수정.
 */
export const reports = pgTable(
  "reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reporterId: uuid("reporter_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    postId: uuid("post_id").references(() => posts.id, { onDelete: "cascade" }),
    commentId: uuid("comment_id").references(() => comments.id, { onDelete: "cascade" }),
    reason: reportReason("reason").notNull(),
    detail: text("detail"),
    status: reportStatus("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    check("reports_exactly_one_target", sql`num_nonnulls(${t.postId}, ${t.commentId}) = 1`),
    check("reports_detail_length", sql`char_length(${t.detail}) <= 1000`),
    unique("reports_reporter_post_unique").on(t.reporterId, t.postId),
    unique("reports_reporter_comment_unique").on(t.reporterId, t.commentId),
    index("reports_status_created_at_idx").on(t.status, t.createdAt.desc()),
    index("reports_reporter_created_at_idx").on(t.reporterId, t.createdAt.desc()),
    // 글/댓글 삭제 시 cascade가 신고를 찾는 데 쓰인다.
    index("reports_post_id_idx").on(t.postId),
    index("reports_comment_id_idx").on(t.commentId),
  ],
).enableRLS()
