"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { FormError } from "@/components/ui/form-error"
import { Textarea } from "@/components/ui/textarea"
import { useAction } from "@/hooks/use-action"
import { createComment } from "../actions"
import { COMMENT_LIMITS } from "../constants"

type CommentFormProps = { postId: string; parentId?: string; placeholder: string }

export function CommentForm({ postId, parentId, placeholder }: CommentFormProps) {
  const [body, setBody] = useState("")
  const { run, isPending, error } = useAction(createComment)

  return (
    <form
      className="space-y-2"
      onSubmit={(event) => {
        event.preventDefault()
        run({ postId, parentId, body }, () => setBody(""))
      }}
    >
      <FormError message={error} />
      <Textarea
        aria-label={placeholder}
        placeholder={placeholder}
        required
        rows={3}
        maxLength={COMMENT_LIMITS.body}
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <Button type="submit" size="sm" disabled={isPending || body.trim().length === 0}>
        등록
      </Button>
    </form>
  )
}
