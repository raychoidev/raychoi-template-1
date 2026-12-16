/** postgres-js 에러는 Drizzle이 DrizzleQueryError(cause)로 감싸므로 cause까지 확인한다. */
function pgErrorCode(error: unknown): string | undefined {
  let current: unknown = error
  for (let depth = 0; depth < 3 && current; depth++) {
    const code = (current as { code?: unknown }).code
    if (typeof code === "string") return code
    current = (current as { cause?: unknown }).cause
  }
  return undefined
}

/** UNIQUE 위반(23505): 중복 가입, 중복 신고, 이미 사용 중인 handle 등. */
export const isUniqueViolation = (error: unknown) => pgErrorCode(error) === "23505"

/** FOREIGN KEY 위반(23503): 존재하지 않는 대상(글, 댓글 등)을 참조할 때. */
export const isForeignKeyViolation = (error: unknown) => pgErrorCode(error) === "23503"
