import type { Metadata } from "next"
import { SignupForm } from "@/features/auth/components/signup-form"

export const metadata: Metadata = { title: "회원가입", robots: { index: false } }

export default function SignupPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">회원가입</h1>
      <SignupForm />
    </>
  )
}
