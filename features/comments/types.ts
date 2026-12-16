import type { AuthorSummary } from "@/features/profiles/types"

export type CommentNode = {
  id: string
  body: string
  createdAt: Date
  author: AuthorSummary
  replies: CommentNode[]
}
