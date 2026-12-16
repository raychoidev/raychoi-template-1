"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { FormError } from "@/components/ui/form-error"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useAction } from "@/hooks/use-action"
import { updateProfile } from "../actions"

type ProfileFormProps = { initial: { handle: string; displayName: string | null; bio: string | null } }

export function ProfileForm({ initial }: ProfileFormProps) {
  const router = useRouter()
  const [handle, setHandle] = useState(initial.handle)
  const [displayName, setDisplayName] = useState(initial.displayName ?? "")
  const [bio, setBio] = useState(initial.bio ?? "")
  const { run, isPending, error, fieldErrors } = useAction(updateProfile)

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        run({ handle, displayName, bio }, () => {
          toast.success("저장했습니다.")
          router.refresh()
        })
      }}
    >
      <FormError message={error} />
      <Field label="핸들 (@ 뒤에 표시)" htmlFor="handle" errors={fieldErrors.handle}>
        <Input id="handle" required maxLength={20} value={handle} onChange={(e) => setHandle(e.target.value)} />
      </Field>
      <Field label="이름" htmlFor="displayName" errors={fieldErrors.displayName}>
        <Input id="displayName" maxLength={50} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
      </Field>
      <Field label="소개" htmlFor="bio" errors={fieldErrors.bio}>
        <Textarea id="bio" rows={4} maxLength={300} value={bio} onChange={(e) => setBio(e.target.value)} />
      </Field>
      <Button type="submit" disabled={isPending}>
        저장
      </Button>
    </form>
  )
}
