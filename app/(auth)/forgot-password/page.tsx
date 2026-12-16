import type { Metadata } from "next"
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form"

export const metadata: Metadata = { title: "비밀번호 찾기", robots: { index: false } }

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">비밀번호 찾기</h1>
      <ForgotPasswordForm />
    </>
  )
}
