import Link from "next/link"
import type { Viewer } from "@/lib/auth/viewer"
import type { CommentNode } from "../types"
import { CommentForm } from "./comment-form"
import { CommentItem } from "./comment-item"

type CommentSectionProps = { postId: string; comments: CommentNode[]; viewer: Viewer | null }

export function CommentSection({ postId, comments, viewer }: CommentSectionProps) {
  const total = comments.reduce((sum, c) => sum + 1 + c.replies.length, 0)

  return (
    <section className="space-y-6" aria-labelledby="comments-heading">
      <h2 id="comments-heading" className="font-semibold">
        댓글 {total}
      </h2>
      {viewer ? (
        <CommentForm postId={postId} placeholder="댓글을 입력하세요" />
      ) : (
        <p className="text-sm text-muted-foreground">
          댓글을 작성하려면{" "}
          <Link
            href={`/login?next=${encodeURIComponent(`/posts/${postId}`)}`}
            className="font-medium text-foreground underline underline-offset-4"
          >
            로그인
          </Link>
          해 주세요.
        </p>
      )}
      <ul className="space-y-6">
        {comments.map((comment) => (
          <CommentItem key={comment.id} comment={comment} postId={postId} viewer={viewer} />
        ))}
      </ul>
    </section>
  )
}
