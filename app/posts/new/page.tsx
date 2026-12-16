import type { Metadata } from "next"
import { createPost } from "@/features/posts/actions"
import { PostForm } from "@/features/posts/components/post-form"
import { requireViewerForPage } from "@/lib/auth/guards"

export const metadata: Metadata = { title: "글쓰기" }

export default async function NewPostPage() {
  await requireViewerForPage("/posts/new")
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">글쓰기</h1>
      <PostForm submitLabel="등록" onSubmit={createPost} />
    </div>
  )
}
