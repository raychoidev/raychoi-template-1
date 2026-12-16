import type { Viewer } from "@/lib/auth/viewer"

/** 다른 사용자에게 보여주는 공개 프로필 요약(글/댓글 작성자 표시용). */
export type AuthorSummary = Pick<Viewer, "id" | "handle" | "displayName" | "avatarUrl">
