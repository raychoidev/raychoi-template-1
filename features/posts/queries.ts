import "server-only"
import { desc, eq, sql } from "drizzle-orm"
import { cache } from "react"
import { db } from "@/db"
import { comments, postLikes, posts, profiles } from "@/db/schema"
import { PAGE_SIZE, slicePage } from "@/lib/pagination"
import type { PostDetail, PostSummary } from "./types"

/**
 * 읽기 쿼리는 viewerId를 인자로 받는다(세션을 몰래 읽지 않는다).
 * → 호출부(page)가 "누구의 시점인지" 명시하고, 테스트에서 세션 없이 호출할 수 있다.
 * 집계는 상관 서브쿼리로 한 번에 가져와 N+1을 피한다.
 */
function postColumns(viewerId: string | null) {
  return {
    id: posts.id,
    title: posts.title,
    createdAt: posts.createdAt,
    updatedAt: posts.updatedAt,
    author: {
      id: profiles.id,
      handle: profiles.handle,
      displayName: profiles.displayName,
      avatarUrl: profiles.avatarUrl,
    },
    likeCount: sql<number>`(select count(*) from ${postLikes} where ${postLikes.postId} = ${posts.id})`.mapWith(Number),
    commentCount: sql<number>`(select count(*) from ${comments} where ${comments.postId} = ${posts.id})`.mapWith(
      Number,
    ),
    viewerLiked: viewerId
      ? sql<boolean>`exists(select 1 from ${postLikes} where ${postLikes.postId} = ${posts.id} and ${postLikes.profileId} = ${viewerId})`
      : sql<boolean>`false`,
  }
}

type ListOptions = { page: number; viewerId: string | null; authorId?: string }

/** 최신순 글 목록 (페이지네이션: limit+1 조회로 다음 페이지 여부 판단). */
export async function listPosts({ page, viewerId, authorId }: ListOptions) {
  const rows = await db
    .select({ ...postColumns(viewerId), excerpt: sql<string>`left(${posts.body}, 200)` })
    .from(posts)
    .innerJoin(profiles, eq(posts.authorId, profiles.id))
    .where(authorId ? eq(posts.authorId, authorId) : undefined)
    .orderBy(desc(posts.createdAt), desc(posts.id))
    .limit(PAGE_SIZE + 1)
    .offset((page - 1) * PAGE_SIZE)

  const { items, hasNext } = slicePage<PostSummary>(rows)
  return { items, hasNext }
}

/** generateMetadata와 page가 같은 요청에서 함께 부르므로 요청 단위로 캐시한다. */
export const getPost = cache(async (id: string, viewerId: string | null): Promise<PostDetail | null> => {
  const [row] = await db
    .select({ ...postColumns(viewerId), body: posts.body })
    .from(posts)
    .innerJoin(profiles, eq(posts.authorId, profiles.id))
    .where(eq(posts.id, id))
    .limit(1)
  return row ?? null
})
