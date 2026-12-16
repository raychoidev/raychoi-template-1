/* 신고 도메인 상수 — DB enum, zod 스키마, UI 라벨이 모두 이 값을 공유한다. (순수 모듈: 클라이언트 import 가능) */

export const REPORT_REASONS = ["spam", "abuse", "inappropriate", "other"] as const
export type ReportReason = (typeof REPORT_REASONS)[number]

export const REPORT_STATUSES = ["pending", "reviewed", "resolved", "dismissed"] as const
export type ReportStatus = (typeof REPORT_STATUSES)[number]

/** 사용자당 신고 빈도 제한. */
export const REPORT_RATE_LIMIT = { max: 20, windowMinutes: 60 } as const

export const REPORT_REASON_LABELS: Record<ReportReason, string> = {
  spam: "스팸·광고",
  abuse: "욕설·괴롭힘",
  inappropriate: "부적절한 내용",
  other: "기타",
}

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  pending: "대기",
  reviewed: "검토함",
  resolved: "처리 완료",
  dismissed: "기각",
}
