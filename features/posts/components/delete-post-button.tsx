"use client"

import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { deletePost } from "../actions"

export function DeletePostButton({ postId }: { postId: string }) {
  const { run, isPending, error } = useAction(deletePost)

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        disabled={isPending}
        onClick={() => {
          if (window.confirm("이 글을 삭제할까요? 댓글도 함께 삭제됩니다.")) run({ id: postId })
        }}
      >
        삭제
      </Button>
      {error ? <span className="text-xs text-destructive">{error}</span> : null}
    </>
  )
}
