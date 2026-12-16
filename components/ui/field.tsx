import * as React from "react"
import { Label } from "./label"

type FieldProps = { label: string; htmlFor: string; errors?: string[]; children: React.ReactNode }

/** 라벨 + 입력 + 필드 에러 메시지를 묶는 폼 필드 래퍼. */
export function Field({ label, htmlFor, errors, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {errors?.map((message) => (
        <p key={message} role="alert" className="text-xs text-destructive">
          {message}
        </p>
      ))}
    </div>
  )
}
