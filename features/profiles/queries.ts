import "server-only"
import { eq, sql } from "drizzle-orm"
import { cache } from "react"
import { db } from "@/db"
import { posts, profiles } from "@/db/schema"

export type ProfileDetail = {
  id: string
  handle: string
  displayName: string | null
  avatarUrl: string | null
  bio: string | null
  createdAt: Date
  postCount: number
}

/** generateMetadata와 page가 같은 요청에서 함께 부르므로 요청 단위로 캐시한다. */
export const getProfileByHandle = cache(async (handle: string): Promise<ProfileDetail | null> => {
  const [row] = await db
    .select({
      id: profiles.id,
      handle: profiles.handle,
      displayName: profiles.displayName,
      avatarUrl: profiles.avatarUrl,
      bio: profiles.bio,
      createdAt: profiles.createdAt,
      postCount: sql<number>`(select count(*) from ${posts} where ${posts.authorId} = ${profiles.id})`.mapWith(Number),
    })
    .from(profiles)
    .where(eq(profiles.handle, handle))
    .limit(1)
  return row ?? null
})
