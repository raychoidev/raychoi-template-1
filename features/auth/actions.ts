"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { ActionError, publicAction } from "@/lib/action"
import { safeNextPath } from "@/lib/auth/redirect"
import { siteUrl } from "@/lib/site"
import { createClient } from "@/lib/supabase/server"
import { emptySchema, loginSchema, oauthSchema, signupSchema } from "./schema"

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
