"use client"

import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { FormError } from "@/components/ui/form-error"
import { Input } from "@/components/ui/input"
import { useAction } from "@/hooks/use-action"
import { signInWithPassword } from "../actions"
import { GoogleButton } from "./google-button"

export function LoginForm({ next, callbackFailed }: { next?: string; callbackFailed: boolean }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const { run, isPending, error, fieldErrors } = useAction(signInWithPassword)

  return (
    <div className="space-y-4">
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          run({ email, password, next })
        }}
      >
        <FormError
          message={
            error ??
            (callbackFailed ? "로그인을 완료하지 못했습니다. 이메일 인증을 마쳤다면 아래에서 로그인해 주세요." : null)
          }
        />
        <Field label="이메일" htmlFor="email" errors={fieldErrors.email}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="비밀번호" htmlFor="password" errors={fieldErrors.password}>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <Button type="submit" className="w-full" disabled={isPending}>
          로그인
        </Button>
        <p className="text-right text-sm">
          <Link href="/forgot-password" className="text-muted-foreground underline underline-offset-4">
            비밀번호를 잊으셨나요?
          </Link>
        </p>
      </form>
      <GoogleButton next={next} />
      <p className="text-center text-sm text-muted-foreground">
        계정이 없으신가요?{" "}
        <Link href="/signup" className="font-medium text-foreground underline underline-offset-4">
          가입하기
        </Link>
      </p>
    </div>
  )
}
