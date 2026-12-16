import { resetDatabase } from "./db-reset"

/** DB 통합 테스트 준비. TEST_DATABASE_URL이 없으면 아무것도 하지 않고, 통합 테스트는 skip된다. */
export default async function setup() {
  const url = process.env.TEST_DATABASE_URL
  if (url) await resetDatabase(url)
}
