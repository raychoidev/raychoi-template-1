import "server-only"
import { asc, eq } from "drizzle-orm"
import { db } from "@/db"
import { comments, profiles } from "@/db/schema"
import { buildCommentTree } from "./tree"
import type { CommentNode } from "./types"

/** 글의 댓글 전체를 트리로 반환한다. (소규모 게시판 가정 — 글당 댓글이 수천 개를 넘으면 페이지네이션을 도입한다) */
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

  return buildCommentTree(rows)
}
