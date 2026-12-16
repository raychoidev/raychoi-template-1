"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { ActionError, publicAction, userAction } from "@/lib/action"
import { safeNextPath } from "@/lib/auth/redirect"
import { siteUrl } from "@/lib/site"
import { createClient } from "@/lib/supabase/server"
import {
  emptySchema,
  forgotPasswordSchema,
  loginSchema,
  oauthSchema,
  resetPasswordSchema,
  signupSchema,
} from "./schema"

export const signInWithPassword = publicAction(loginSchema, async ({ input }) => {
  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email: input.email, password: input.password })

  if (error) {
    if (error.code === "email_not_confirmed") throw new ActionError("이메일 인증을 먼저 완료해 주세요.")
    // 계정 존재 여부를 노출하지 않도록 동일한 메시지를 쓴다.
    throw new ActionError("이메일 또는 비밀번호가 올바르지 않습니다.")
  }

  revalidatePath("/", "layout")
  redirect(safeNextPath(input.next))
})

export const signUpWithPassword = publicAction(signupSchema, async ({ input }) => {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: { emailRedirectTo: `${siteUrl}/auth/callback` },
  })
  if (error) throw new ActionError("가입하지 못했습니다. 입력한 정보를 확인해 주세요.")

  // 이메일 인증이 꺼져 있으면 세션이 바로 생긴다. 켜져 있으면 인증 메일 안내를 보여준다.
  if (data.session) {
    revalidatePath("/", "layout")
    redirect("/")
  }
  return { needsEmailConfirmation: true as const }
})

export const signInWithGoogle = publicAction(oauthSchema, async ({ input }) => {
  const supabase = await createClient()
  const next = safeNextPath(input.next)
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent(next)}` },
  })
  if (error || !data.url) throw new ActionError("Google 로그인을 시작하지 못했습니다.")
  redirect(data.url)
})

export const signOut = publicAction(emptySchema, async () => {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath("/", "layout")
  redirect("/")
})

/** 비밀번호 재설정 메일 발송. 가입 여부를 노출하지 않도록 결과는 항상 같다. */
export const requestPasswordReset = publicAction(forgotPasswordSchema, async ({ input }) => {
  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(input.email, {
    redirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent("/reset-password")}`,
  })
  // 발송 한도 초과 같은 서비스 오류만 알린다. "없는 이메일"은 Supabase도 성공으로 응답한다.
  if (error?.code === "over_email_send_rate_limit") throw new ActionError("잠시 후 다시 시도해 주세요.")
})

/** 로그인(또는 재설정 링크로 만들어진 임시 세션) 상태에서 비밀번호를 바꾼다. */
export const updatePassword = userAction(resetPasswordSchema, async ({ input }) => {
  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ password: input.password })
  if (error) throw new ActionError("비밀번호를 변경하지 못했습니다. 다른 비밀번호로 다시 시도해 주세요.")
  revalidatePath("/", "layout")
  redirect("/")
})
