import { PostList } from "@/features/posts/components/post-list"
import { listPosts } from "@/features/posts/queries"
import { getViewer } from "@/lib/auth/session"
import { Pagination } from "@/components/pagination"
import { parsePage } from "@/lib/pagination"

export default async function HomePage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = parsePage((await searchParams).page)
  const viewer = await getViewer()
  const { items, hasNext } = await listPosts({ page, viewerId: viewer?.id ?? null })

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">게시판</h1>
      <PostList posts={items} emptyMessage="아직 글이 없습니다. 첫 글을 작성해 보세요." />
      <Pagination page={page} hasNext={hasNext} basePath="/" />
    </div>
  )
}
