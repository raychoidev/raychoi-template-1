import type { Metadata } from "next"
import Link from "next/link"
import { Time } from "@/components/time"
import { Card } from "@/components/ui/card"
import { REPORT_REASON_LABELS } from "@/features/reports/constants"
import { ReportStatusSelect } from "@/features/reports/components/report-status-select"
import { listReports } from "@/features/reports/queries"
import { requireAdminForPage } from "@/lib/auth/guards"

export const metadata: Metadata = { title: "신고 관리", robots: { index: false } }

export default async function AdminReportsPage() {
  await requireAdminForPage("/admin/reports")
  const reports = await listReports()

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">신고 관리</h1>
      {reports.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">접수된 신고가 없습니다.</p>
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
