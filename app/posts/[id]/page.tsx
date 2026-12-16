import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { z } from "zod"
import { CommentSection } from "@/features/comments/components/comment-section"
import { listComments } from "@/features/comments/queries"
import { PostDetail } from "@/features/posts/components/post-detail"
import { getPost } from "@/features/posts/queries"
import { getViewer } from "@/lib/auth/session"

type Props = { params: Promise<{ id: string }> }

async function loadPost(rawId: string) {
  const id = z.uuid().safeParse(rawId)
  if (!id.success) return null
  const viewer = await getViewer()
  const post = await getPost(id.data, viewer?.id ?? null)
  return post ? { post, viewer } : null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const loaded = await loadPost((await params).id)
  return loaded ? { title: loaded.post.title, description: loaded.post.body.slice(0, 120) } : {}
}

export default async function PostPage({ params }: Props) {
  const loaded = await loadPost((await params).id)
  if (!loaded) notFound()
  const { post, viewer } = loaded
  const comments = await listComments(post.id)

  return (
    <div className="space-y-10">
      <PostDetail post={post} viewer={viewer} />
      <CommentSection postId={post.id} comments={comments} viewer={viewer} />
    </div>
  )
}
