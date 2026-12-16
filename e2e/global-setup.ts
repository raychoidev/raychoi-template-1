import postgres from "postgres"
import { resetDatabase } from "../tests/db-reset"
import { USERS } from "./support/users.mjs"

/** E2E 시작 전: 일회용 DB 초기화 + 고정 사용자 시드(가입 트리거가 profiles를 만든다). */
export default async function globalSetup() {
  const url = process.env.E2E_DATABASE_URL ?? process.env.TEST_DATABASE_URL
  if (!url)
    throw new Error("E2E_DATABASE_URL (또는 TEST_DATABASE_URL)이 필요합니다. README의 'E2E 테스트'를 참고하세요.")

  await resetDatabase(url)
  const sql = postgres(url, { max: 1 })
  try {
    for (const user of Object.values(USERS)) {
      await sql`insert into auth.users (id, email, raw_user_meta_data) values (${user.id}, ${user.email}, '{}')`
      if (user.role === "admin") await sql`update public.profiles set role = 'admin' where id = ${user.id}`
    }
  } finally {
    await sql.end()
  }
}
