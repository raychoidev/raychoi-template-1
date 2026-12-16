"use client"

import { toast } from "sonner"
import { useAction } from "@/hooks/use-action"
import { setReportStatus } from "../actions"
import { REPORT_STATUSES, REPORT_STATUS_LABELS, type ReportStatus } from "../constants"

export function ReportStatusSelect({ reportId, status }: { reportId: string; status: ReportStatus }) {
  const { run, isPending } = useAction(setReportStatus)

  return (
    <select
      aria-label="처리 상태"
      value={status}
      disabled={isPending}
      onChange={(event) =>
        run({ id: reportId, status: event.target.value as ReportStatus }, () => toast.success("상태를 변경했습니다."))
      }
      className="h-8 rounded-md border border-border bg-background px-2 text-xs"
    >
      {REPORT_STATUSES.map((value) => (
        <option key={value} value={value}>
          {REPORT_STATUS_LABELS[value]}
        </option>
      ))}
    </select>
  )
}
