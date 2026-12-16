import Link from "next/link"
import { Button } from "@/components/ui/button"
import { UserMenu } from "@/features/auth/components/user-menu"
import type { Viewer } from "@/lib/auth/viewer"
import { siteName } from "@/lib/site"
import { ThemeToggle } from "./theme-toggle"

/** 사이트 상단 바. 로그인 사용자 정보는 props로 받는다(데이터 소스를 모른다). */
export function SiteHeader({ viewer }: { viewer: Viewer | null }) {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-3xl items-center gap-2 px-4">
        <Link href="/" className="mr-auto font-semibold">
          {siteName}
        </Link>
        {viewer ? (
          <Button asChild size="sm">
            <Link href="/posts/new">글쓰기</Link>
          </Button>
        ) : (
          <>
            <Button asChild variant="ghost" size="sm">
              <Link href="/login">로그인</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/signup">가입</Link>
            </Button>
          </>
        )}
        <ThemeToggle />
        {viewer ? <UserMenu viewer={viewer} /> : null}
      </div>
    </header>
  )
}
