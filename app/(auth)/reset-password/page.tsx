import type { Metadata } from "next"
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form"
import { requireViewerForPage } from "@/lib/auth/guards"

export const metadata: Metadata = { title: "비밀번호 변경", robots: { index: false } }

/** 재설정 메일 링크(→ /auth/callback) 또는 설정 화면에서 들어온다. 로그인(임시 세션 포함) 상태여야 한다. */
export default async function ResetPasswordPage() {
  await requireViewerForPage("/reset-password")
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">비밀번호 변경</h1>
      <ResetPasswordForm />
    </>
  )
}
