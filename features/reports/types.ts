import type { ReportReason, ReportStatus } from "./constants"

export type AdminReport = {
  id: string
  reason: ReportReason
  detail: string | null
  status: ReportStatus
  createdAt: Date
  reporterHandle: string
  target: { kind: "post" | "comment"; label: string; href: string }
}
