"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { FormError } from "@/components/ui/form-error"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"
import { useAction } from "@/hooks/use-action"
import { createReport } from "../actions"
import { REPORT_REASONS, REPORT_REASON_LABELS, type ReportReason } from "../constants"

type ReportButtonProps = { target: { postId: string } | { commentId: string }; compact?: boolean }

/** 신고 폼을 네이티브 <details>로 펼친다. 로그인한 사용자에게만 렌더링한다(호출부 책임). */
export function ReportButton({ target, compact = false }: ReportButtonProps) {
  const [reason, setReason] = useState<ReportReason>("spam")
  const [detail, setDetail] = useState("")
  const [open, setOpen] = useState(false)
  const { run, isPending, error } = useAction(createReport)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={`rounded-md px-2 hover:bg-accent ${compact ? "py-1 text-xs" : "py-1.5 text-sm"}`}>
        신고
      </PopoverTrigger>
      <PopoverContent>
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault()
            run({ ...target, reason, detail }, () => {
              toast.success("신고가 접수되었습니다.")
              setOpen(false)
              setDetail("")
            })
          }}
        >
          <FormError message={error} />
          <fieldset className="space-y-1.5">
            <legend className="mb-1 text-xs text-muted-foreground">신고 사유</legend>
            {REPORT_REASONS.map((value) => (
              <label key={value} className="flex items-center gap-2">
                <input type="radio" name="reason" checked={reason === value} onChange={() => setReason(value)} />
                {REPORT_REASON_LABELS[value]}
              </label>
            ))}
          </fieldset>
          <Textarea
            aria-label="상세 내용(선택)"
            placeholder="상세 내용 (선택)"
            rows={3}
            maxLength={1000}
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
          />
          <Button type="submit" size="sm" disabled={isPending}>
            신고하기
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  )
}
