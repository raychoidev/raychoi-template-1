import { z } from "zod"
import { REPORT_REASONS, REPORT_STATUSES } from "./constants"

/** 신고 대상은 글 또는 댓글 중 정확히 하나. (DB check 제약 reports_exactly_one_target과 동일한 규칙) */
export const createReportSchema = z
  .object({
    postId: z.uuid().optional(),
    commentId: z.uuid().optional(),
    reason: z.enum(REPORT_REASONS),
    detail: z.string().trim().max(1000, "상세 내용은 1000자 이하로 입력해 주세요.").optional(),
  })
  .refine((v) => Number(Boolean(v.postId)) + Number(Boolean(v.commentId)) === 1, {
    message: "신고 대상이 올바르지 않습니다.",
  })

export const setReportStatusSchema = z.object({ id: z.uuid(), status: z.enum(REPORT_STATUSES) })
