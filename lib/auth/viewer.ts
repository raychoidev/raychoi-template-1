/* 사용자 역할 — DB enum, 가드, UI가 공유한다. (순수 모듈: 클라이언트 import 가능) */

export const USER_ROLES = ["user", "admin"] as const
export type UserRole = (typeof USER_ROLES)[number]

/** 화면에 필요한 최소 로그인 사용자 정보. 서버 → 클라이언트 컴포넌트로 안전하게 전달할 수 있는 직렬화 가능한 형태. */
export type Viewer = {
  id: string
  handle: string
  displayName: string | null
  avatarUrl: string | null
  role: UserRole
}
