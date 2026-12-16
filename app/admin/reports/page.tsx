import type { Metadata } from "next"
import Link from "next/link"
import { Time } from "@/components/time"
import { Card } from "@/components/ui/card"
import {
  REPORT_REASON_LABELS,
  REPORT_STATUSES,
  REPORT_STATUS_LABELS,
  type ReportStatus,
} from "@/features/reports/constants"
import { ReportStatusSelect } from "@/features/reports/components/report-status-select"
import { listReports } from "@/features/reports/queries"
import { requireAdminForPage } from "@/lib/auth/guards"

export const metadata: Metadata = { title: "신고 관리", robots: { index: false } }

const isStatus = (value: string | undefined): value is ReportStatus => REPORT_STATUSES.some((s) => s === value)

export default async function AdminReportsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdminForPage("/admin/reports")
  const { status } = await searchParams
  // 기본은 처리 대기 건만 보여준다. ?status=all 이면 전체.
  const filter = status === "all" ? undefined : isStatus(status) ? status : "pending"
  const reports = await listReports(filter)

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">신고 관리</h1>
      <nav className="flex flex-wrap gap-2 text-sm" aria-label="상태 필터">
        {[...REPORT_STATUSES, "all" as const].map((value) => {
          const active = (filter ?? "all") === value
          return (
            <Link
              key={value}
              href={`/admin/reports?status=${value}`}
              aria-current={active ? "page" : undefined}
              className={`rounded-full border px-3 py-1 ${active ? "border-foreground font-medium" : "border-border text-muted-foreground"}`}
            >
              {value === "all" ? "전체" : REPORT_STATUS_LABELS[value]}
            </Link>
          )
        })}
      </nav>
      {reports.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">해당 상태의 신고가 없습니다.</p>
      ) : null}
      <ul className="space-y-3">
        {reports.map((report) => (
          <li key={report.id}>
            <Card className="space-y-2 p-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{REPORT_REASON_LABELS[report.reason]}</span>
                <ReportStatusSelect reportId={report.id} status={report.status} />
              </div>
              <Link href={report.target.href} className="block truncate text-muted-foreground hover:underline">
                [{report.target.kind === "post" ? "글" : "댓글"}] {report.target.label}
              </Link>
              {report.detail ? <p className="whitespace-pre-wrap">{report.detail}</p> : null}
              <p className="text-xs text-muted-foreground">
                @{report.reporterHandle} · <Time date={report.createdAt} />
              </p>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  )
}
