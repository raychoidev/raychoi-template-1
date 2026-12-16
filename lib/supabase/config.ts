/* Supabase 공개 설정. NEXT_PUBLIC_* 값은 리터럴로 참조해야 번들에 인라인된다. */

export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are required (see .env.example)")
  }
  return { url, key }
}
