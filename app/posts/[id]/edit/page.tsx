import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"
import { z } from "zod"
import { updatePost } from "@/features/posts/actions"
import { PostForm } from "@/features/posts/components/post-form"
import { getPost } from "@/features/posts/queries"
import { requireViewerForPage } from "@/lib/auth/guards"

export const metadata: Metadata = { title: "글 수정" }

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const rawId = (await params).id
  const id = z.uuid().safeParse(rawId)
  if (!id.success) notFound()

  const viewer = await requireViewerForPage(`/posts/${rawId}/edit`)
  const post = await getPost(id.data, viewer.id)
  if (!post) notFound()
  if (post.author.id !== viewer.id) redirect(`/posts/${post.id}`)

  async function submit(input: { title: string; body: string }) {
    "use server"
    return updatePost({ id: post!.id, ...input })
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">글 수정</h1>
      <PostForm initial={{ title: post.title, body: post.body }} submitLabel="저장" onSubmit={submit} />
    </div>
  )
}
