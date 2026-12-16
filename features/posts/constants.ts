export const POST_LIMITS = { title: 120, body: 10_000 } as const

/** 사용자당 글 작성 빈도 제한. */
export const POST_RATE_LIMIT = { max: 10, windowMinutes: 60 } as const
