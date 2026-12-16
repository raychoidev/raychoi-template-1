"use server"

import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { db } from "@/db"
import { reports } from "@/db/schema"
import { ActionError, adminAction, userAction } from "@/lib/action"
import { isForeignKeyViolation, isUniqueViolation } from "@/lib/db-errors"
import { assertWithinRateLimit } from "@/lib/rate-limit"
import { REPORT_RATE_LIMIT } from "./constants"
import { createReportSchema, setReportStatusSchema } from "./schema"

export const createReport = userAction(createReportSchema, async ({ input, user }) => {
  await assertWithinRateLimit({
    table: reports,
    ownerColumn: reports.reporterId,
    createdAtColumn: reports.createdAt,
    ownerId: user.id,
    limit: REPORT_RATE_LIMIT,
  })
  try {
    await db.insert(reports).values({
      reporterId: user.id,
      postId: input.postId,
      commentId: input.commentId,
      reason: input.reason,
      detail: input.detail || null,
    })
  } catch (error) {
    if (isUniqueViolation(error)) throw new ActionError("이미 신고한 대상입니다.")
    if (isForeignKeyViolation(error)) throw new ActionError("존재하지 않는 대상입니다.")
    throw error
  }
})

export const setReportStatus = adminAction(setReportStatusSchema, async ({ input }) => {
  await db.update(reports).set({ status: input.status }).where(eq(reports.id, input.id))
  revalidatePath("/admin/reports")
})
