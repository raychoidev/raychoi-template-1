"use client"

import Link from "next/link"
import { Avatar } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAction } from "@/hooks/use-action"
import type { Viewer } from "@/lib/auth/viewer"
import { signOut } from "../actions"

/** 헤더 우측 사용자 메뉴. 키보드 조작·바깥 클릭·항목 선택 시 닫힘은 Radix가 처리한다. */
export function UserMenu({ viewer }: { viewer: Viewer }) {
  const { run, isPending } = useAction(signOut)
  const name = viewer.displayName ?? viewer.handle

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`${name} 메뉴`}
      >
        <Avatar src={viewer.avatarUrl} name={name} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>@{viewer.handle}</DropdownMenuLabel>
        <DropdownMenuItem asChild>
          <Link href={`/u/${viewer.handle}`}>내 프로필</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/settings">설정</Link>
        </DropdownMenuItem>
        {viewer.role === "admin" ? (
          <DropdownMenuItem asChild>
            <Link href="/admin/reports">신고 관리</Link>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={isPending} onSelect={() => run({})}>
          로그아웃
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
