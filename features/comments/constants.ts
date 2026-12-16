export const COMMENT_LIMITS = { body: 2000 } as const

/** 사용자당 댓글 작성 빈도 제한. */
export const COMMENT_RATE_LIMIT = { max: 30, windowMinutes: 60 } as const
