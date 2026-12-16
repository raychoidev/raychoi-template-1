"use client"

import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { signInWithGoogle } from "../actions"

export function GoogleButton({ next }: { next?: string }) {
  const { run, isPending } = useAction(signInWithGoogle)
  return (
    <Button type="button" variant="outline" className="w-full" disabled={isPending} onClick={() => run({ next })}>
      Google로 계속하기
    </Button>
  )
}
