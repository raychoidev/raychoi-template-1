"use client"

import { Heart } from "lucide-react"
import { useOptimistic, useTransition } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { toggleLike } from "../actions"

type LikeState = { liked: boolean; count: number }

/** 낙관적 업데이트: 클릭 즉시 UI를 바꾸고, 서버 결과(revalidate)로 확정/롤백한다. */
export function LikeButton({ postId, initial, canLike }: { postId: string; initial: LikeState; canLike: boolean }) {
  const [state, setOptimistic] = useOptimistic(initial, (current: LikeState) => ({
    liked: !current.liked,
    count: current.count + (current.liked ? -1 : 1),
  }))
  const [, startTransition] = useTransition()

  function handleClick() {
    if (!canLike) return toast.info("로그인 후 좋아요를 누를 수 있습니다.")
    startTransition(async () => {
      setOptimistic(undefined)
      const result = await toggleLike({ id: postId })
      if (!result.ok) toast.error(result.error)
    })
  }

  return (
    <Button variant="outline" size="sm" onClick={handleClick} aria-pressed={state.liked}>
      <Heart className={cn(state.liked && "fill-current text-destructive")} />
      {state.count}
    </Button>
  )
}
