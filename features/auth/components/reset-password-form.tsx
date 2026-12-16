"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { FormError } from "@/components/ui/form-error"
import { Input } from "@/components/ui/input"
import { useAction } from "@/hooks/use-action"
import { updatePassword } from "../actions"

export function ResetPasswordForm() {
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const { run, isPending, error, fieldErrors } = useAction(updatePassword)

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        run({ password, confirmPassword })
      }}
    >
      <FormError message={error} />
      <Field label="새 비밀번호 (8자 이상)" htmlFor="password" errors={fieldErrors.password}>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>
      <Field label="새 비밀번호 확인" htmlFor="confirmPassword" errors={fieldErrors.confirmPassword}>
        <Input
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
      </Field>
      <Button type="submit" className="w-full" disabled={isPending}>
        비밀번호 변경
      </Button>
    </form>
  )
}
