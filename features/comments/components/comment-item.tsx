import { AuthorLine } from "@/features/profiles/components/author-line"
import { ReportButton } from "@/features/reports/components/report-button"
import type { Viewer } from "@/lib/auth/viewer"
import type { CommentNode } from "../types"
import { CommentForm } from "./comment-form"
import { DeleteCommentButton } from "./delete-comment-button"

type CommentItemProps = { comment: CommentNode; postId: string; viewer: Viewer | null; isReply?: boolean }

export function CommentItem({ comment, postId, viewer, isReply = false }: CommentItemProps) {
  const isMine = viewer?.id === comment.author.id
  const canDelete = isMine || viewer?.role === "admin"

  return (
    <li className="space-y-2">
      <AuthorLine author={comment.author} date={comment.createdAt} />
      <p className="text-sm leading-6 break-words whitespace-pre-wrap">{comment.body}</p>
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        {viewer && !isReply ? (
          <details className="group">
            <summary className="cursor-pointer list-none rounded-md px-2 py-1 hover:bg-accent [&::-webkit-details-marker]:hidden">
              답글
            </summary>
            <div className="mt-2 w-[min(32rem,80vw)]">
              <CommentForm postId={postId} parentId={comment.id} placeholder="답글을 입력하세요" />
            </div>
          </details>
        ) : null}
        {canDelete ? <DeleteCommentButton commentId={comment.id} /> : null}
        {viewer && !isMine ? <ReportButton target={{ commentId: comment.id }} compact /> : null}
      </div>
      {comment.replies.length > 0 ? (
        <ul className="space-y-4 border-l border-border pl-4">
          {comment.replies.map((reply) => (
            <CommentItem key={reply.id} comment={reply} postId={postId} viewer={viewer} isReply />
          ))}
        </ul>
      ) : null}
    </li>
  )
}
