"use client"

import Link from "next/link"
import { Avatar } from "@/components/ui/avatar"
import { useAction } from "@/hooks/use-action"
import type { Viewer } from "@/lib/auth/viewer"
import { signOut } from "../actions"

/** 헤더 우측 사용자 메뉴. 네이티브 <details>로 구현해 JS/의존성 없이 열고 닫는다. */
export function UserMenu({ viewer }: { viewer: Viewer }) {
  const { run, isPending } = useAction(signOut)
  const name = viewer.displayName ?? viewer.handle

  return (
    <details className="group relative">
      <summary className="flex cursor-pointer list-none items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <Avatar src={viewer.avatarUrl} name={name} />
        <span className="sr-only">{name} 메뉴</span>
      </summary>
      <div className="absolute right-0 z-20 mt-2 w-44 rounded-md border border-border bg-card p-1 text-sm shadow-md">
        <p className="truncate px-2 py-1.5 text-xs text-muted-foreground">@{viewer.handle}</p>
        <MenuLink href={`/u/${viewer.handle}`}>내 프로필</MenuLink>
        <MenuLink href="/settings">설정</MenuLink>
        {viewer.role === "admin" ? <MenuLink href="/admin/reports">신고 관리</MenuLink> : null}
        <button
          type="button"
          disabled={isPending}
          onClick={() => run({})}
          className="block w-full rounded-sm px-2 py-1.5 text-left hover:bg-accent disabled:opacity-50"
        >
          로그아웃
        </button>
      </div>
    </details>
  )
}

function MenuLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="block rounded-sm px-2 py-1.5 hover:bg-accent">
      {children}
    </Link>
  )
}
