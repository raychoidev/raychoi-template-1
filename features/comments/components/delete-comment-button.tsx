"use client"

import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { deleteComment } from "../actions"

export function DeleteCommentButton({ commentId }: { commentId: string }) {
  const { run, isPending, error } = useAction(deleteComment)

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="h-6 px-2 text-xs"
        disabled={isPending}
        onClick={() => {
          if (window.confirm("이 댓글을 삭제할까요?")) run({ id: commentId })
        }}
      >
        삭제
      </Button>
      {error ? <span className="text-xs text-destructive">{error}</span> : null}
    </>
  )
}
