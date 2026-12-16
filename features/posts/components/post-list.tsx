import { Heart, MessageSquare } from "lucide-react"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import type { PostSummary } from "../types"
import { AuthorLine } from "@/features/profiles/components/author-line"

export function PostList({ posts, emptyMessage }: { posts: PostSummary[]; emptyMessage: string }) {
  if (posts.length === 0) {
    return <p className="py-16 text-center text-sm text-muted-foreground">{emptyMessage}</p>
  }

  return (
    <ul className="space-y-3">
      {posts.map((post) => (
        <li key={post.id}>
          <Card className="space-y-2 p-4 transition-colors hover:bg-accent/40">
            <Link href={`/posts/${post.id}`} className="block space-y-1">
              <h2 className="font-medium">{post.title}</h2>
              <p className="line-clamp-2 text-sm text-muted-foreground">{post.excerpt}</p>
            </Link>
            <div className="flex items-center justify-between">
              <AuthorLine author={post.author} date={post.createdAt} />
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Heart className="size-3.5" aria-hidden /> {post.likeCount}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MessageSquare className="size-3.5" aria-hidden /> {post.commentCount}
                </span>
              </div>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  )
}
