"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { FormError } from "@/components/ui/form-error"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useAction } from "@/hooks/use-action"
import { createPost, updatePost } from "../actions"
import { POST_LIMITS } from "../constants"

type PostFormProps = {
  /** 있으면 수정 모드. 없으면 새 글 작성. 성공하면 액션이 상세 페이지로 redirect한다. */
  postId?: string
  initial?: { title: string; body: string }
}

export function PostForm({ postId, initial }: PostFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "")
  const [body, setBody] = useState(initial?.body ?? "")
  const { run, isPending, error, fieldErrors } = useAction((input: { title: string; body: string }) =>
    postId ? updatePost({ id: postId, ...input }) : createPost(input),
  )

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        run({ title, body })
      }}
    >
      <FormError message={error} />
      <Field label="제목" htmlFor="title" errors={fieldErrors.title}>
        <Input
          id="title"
          required
          maxLength={POST_LIMITS.title}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </Field>
      <Field label="내용" htmlFor="body" errors={fieldErrors.body}>
        <Textarea
          id="body"
          required
          rows={12}
          maxLength={POST_LIMITS.body}
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
      </Field>
      <Button type="submit" disabled={isPending}>
        {postId ? "저장" : "등록"}
      </Button>
    </form>
  )
}
