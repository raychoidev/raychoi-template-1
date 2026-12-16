import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ReportButton } from "@/features/reports/components/report-button"
import type { Viewer } from "@/lib/auth/viewer"
import type { PostDetail as PostDetailData } from "../types"
import { AuthorLine } from "@/features/profiles/components/author-line"
import { DeletePostButton } from "./delete-post-button"
import { LikeButton } from "./like-button"

export function PostDetail({ post, viewer }: { post: PostDetailData; viewer: Viewer | null }) {
  const canManage = viewer !== null && (viewer.id === post.author.id || viewer.role === "admin")
  const canEdit = viewer?.id === post.author.id

  return (
    <article className="space-y-4">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">{post.title}</h1>
        <AuthorLine author={post.author} date={post.createdAt} />
      </header>
      <div className="leading-7 break-words whitespace-pre-wrap">{post.body}</div>
      <footer className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <LikeButton
          postId={post.id}
          initial={{ liked: post.viewerLiked, count: post.likeCount }}
          canLike={viewer !== null}
        />
        <div className="ml-auto flex items-center gap-1">
          {canEdit ? (
            <Button asChild variant="ghost" size="sm">
              <Link href={`/posts/${post.id}/edit`}>수정</Link>
            </Button>
          ) : null}
          {canManage ? <DeletePostButton postId={post.id} /> : null}
          {viewer && viewer.id !== post.author.id ? <ReportButton target={{ postId: post.id }} /> : null}
        </div>
      </footer>
    </article>
  )
}
