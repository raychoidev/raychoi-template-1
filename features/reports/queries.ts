import "server-only"
import { desc, eq } from "drizzle-orm"
import { alias } from "drizzle-orm/pg-core"
import { db } from "@/db"
import { comments, posts, profiles, reports } from "@/db/schema"
import type { ReportStatus } from "./constants"
import type { AdminReport } from "./types"

/** 관리자용 신고 목록(최신순). 호출부(page)가 관리자 여부를 먼저 검증해야 한다. */
export async function listReports(status?: ReportStatus): Promise<AdminReport[]> {
  const reporter = alias(profiles, "reporter")
  const commentPost = alias(posts, "comment_post")

  const rows = await db
    .select({
      id: reports.id,
      reason: reports.reason,
      detail: reports.detail,
      status: reports.status,
      createdAt: reports.createdAt,
      reporterHandle: reporter.handle,
      postId: posts.id,
      postTitle: posts.title,
      commentId: comments.id,
      commentBody: comments.body,
      commentPostId: commentPost.id,
    })
    .from(reports)
    .innerJoin(reporter, eq(reports.reporterId, reporter.id))
    .leftJoin(posts, eq(reports.postId, posts.id))
    .leftJoin(comments, eq(reports.commentId, comments.id))
    .leftJoin(commentPost, eq(comments.postId, commentPost.id))
    .where(status ? eq(reports.status, status) : undefined)
    .orderBy(desc(reports.createdAt))
    .limit(200)

  return rows.map((row) => ({
    id: row.id,
    reason: row.reason,
    detail: row.detail,
    status: row.status,
    createdAt: row.createdAt,
    reporterHandle: row.reporterHandle,
    target: row.postId
      ? { kind: "post", label: row.postTitle ?? "", href: `/posts/${row.postId}` }
      : { kind: "comment", label: (row.commentBody ?? "").slice(0, 80), href: `/posts/${row.commentPostId}` },
  }))
}
