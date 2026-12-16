import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Pagination } from "@/components/pagination"
import { Avatar } from "@/components/ui/avatar"
import { PostList } from "@/features/posts/components/post-list"
import { listPosts } from "@/features/posts/queries"
import { getProfileByHandle } from "@/features/profiles/queries"
import { getViewer } from "@/lib/auth/session"
import { parsePage } from "@/lib/pagination"

type Props = { params: Promise<{ handle: string }>; searchParams: Promise<{ page?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const profile = await getProfileByHandle((await params).handle)
  return profile ? { title: profile.displayName ?? `@${profile.handle}`, description: profile.bio ?? undefined } : {}
}

export default async function ProfilePage({ params, searchParams }: Props) {
  const { handle } = await params
  const page = parsePage((await searchParams).page)
  const [profile, viewer] = await Promise.all([getProfileByHandle(handle), getViewer()])
  if (!profile) notFound()

  const { items, hasNext } = await listPosts({ page, viewerId: viewer?.id ?? null, authorId: profile.id })
  const name = profile.displayName ?? profile.handle

  return (
    <div className="space-y-6">
      <header className="flex items-start gap-4">
        <Avatar src={profile.avatarUrl} name={name} className="size-16 text-xl" />
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">{name}</h1>
          <p className="text-sm text-muted-foreground">
            @{profile.handle} · 글 {profile.postCount}개
          </p>
          {profile.bio ? <p className="text-sm whitespace-pre-wrap">{profile.bio}</p> : null}
        </div>
      </header>
      <PostList posts={items} emptyMessage="작성한 글이 없습니다." />
      <Pagination page={page} hasNext={hasNext} basePath={`/u/${profile.handle}`} />
    </div>
  )
}
