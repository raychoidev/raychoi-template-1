"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { FormError } from "@/components/ui/form-error"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useAction } from "@/hooks/use-action"
import type { ActionResult } from "@/lib/action-result"
import { POST_LIMITS } from "../constants"

type PostFormProps = {
  initial?: { title: string; body: string }
  submitLabel: string
  /** 작성은 createPost, 수정은 id를 묶은 updatePost를 넘긴다. 성공 시 액션이 redirect한다. */
  onSubmit: (input: { title: string; body: string }) => Promise<ActionResult<unknown>>
}

export function PostForm({ initial, submitLabel, onSubmit }: PostFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "")
  const [body, setBody] = useState(initial?.body ?? "")
  const { run, isPending, error, fieldErrors } = useAction(onSubmit)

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
        {submitLabel}
      </Button>
    </form>
  )
}
