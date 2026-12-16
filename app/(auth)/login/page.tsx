import type { Metadata } from "next"
import { LoginForm } from "@/features/auth/components/login-form"
import { safeNextPath } from "@/lib/auth/redirect"

export const metadata: Metadata = { title: "로그인", robots: { index: false } }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>
}) {
  const { next, error } = await searchParams
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">로그인</h1>
      <LoginForm next={next ? safeNextPath(next) : undefined} callbackFailed={error === "callback"} />
    </>
  )
}
