import Link from "next/link"
import { Avatar } from "@/components/ui/avatar"
import { Time } from "@/components/time"
import type { AuthorSummary } from "@/features/profiles/types"

/** "아바타 · 이름 · 시각" 한 줄. 글/댓글 작성자 표시에 공통으로 쓴다. */
export function AuthorLine({ author, date }: { author: AuthorSummary; date: Date }) {
  const name = author.displayName ?? author.handle
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <Avatar src={author.avatarUrl} name={name} size="sm" />
      <Link href={`/u/${author.handle}`} className="font-medium text-foreground hover:underline">
        {name}
      </Link>
      <Time date={date} />
    </div>
  )
}
