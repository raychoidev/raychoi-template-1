import "server-only"
import { redirect } from "next/navigation"
import type { Viewer } from "./viewer"
import { getViewer } from "./session"

/** 페이지용 가드: 비로그인이면 로그인 페이지로 보내고, 로그인 후 `next` 경로로 돌아오게 한다. */
export async function requireViewerForPage(next: string): Promise<Viewer> {
  const viewer = await getViewer()
  if (!viewer) redirect(`/login?next=${encodeURIComponent(next)}`)
  return viewer
}

/** 페이지용 가드: 관리자가 아니면 404와 동일하게 홈으로 보낸다. */
export async function requireAdminForPage(next: string): Promise<Viewer> {
  const viewer = await requireViewerForPage(next)
  if (viewer.role !== "admin") redirect("/")
  return viewer
}
