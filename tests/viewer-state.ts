import type { Viewer } from "@/lib/auth/viewer"

/** 통합 테스트에서 "지금 로그인한 사람"을 바꾸는 스위치. (@/lib/auth/session 목이 이 값을 읽는다) */
let current: Viewer | null = null
export const setViewer = (viewer: Viewer | null) => {
  current = viewer
}
export const currentViewer = () => current
