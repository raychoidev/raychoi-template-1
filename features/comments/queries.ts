import "server-only"
import { asc, eq } from "drizzle-orm"
import { db } from "@/db"
import { comments, profiles } from "@/db/schema"
import { buildCommentTree } from "./tree"
import type { CommentNode } from "./types"

const MAX_COMMENTS = 500

/** 글의 댓글 전체를 트리로 반환한다. (최대 500개. 글당 댓글이 그 이상 달리는 서비스면 페이지네이션/더보기를 도입한다) */
export async function listComments(postId: string): Promise<CommentNode[]> {
  const rows = await db
    .select({
      id: comments.id,
      parentId: comments.parentId,
      body: comments.body,
      createdAt: comments.createdAt,
      author: {
        id: profiles.id,
        handle: profiles.handle,
        displayName: profiles.displayName,
        avatarUrl: profiles.avatarUrl,
      },
    })
    .from(comments)
    .innerJoin(profiles, eq(comments.authorId, profiles.id))
    .where(eq(comments.postId, postId))
    .orderBy(asc(comments.createdAt), asc(comments.id))
    .limit(MAX_COMMENTS)

  return buildCommentTree(rows)
}
