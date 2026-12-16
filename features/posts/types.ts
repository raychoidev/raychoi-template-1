import type { AuthorSummary } from "@/features/profiles/types"

export type PostSummary = {
  id: string
  title: string
  excerpt: string
  createdAt: Date
  author: AuthorSummary
  likeCount: number
  commentCount: number
  viewerLiked: boolean
}

export type PostDetail = Omit<PostSummary, "excerpt"> & {
  body: string
  updatedAt: Date
}
