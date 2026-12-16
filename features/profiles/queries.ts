import "server-only"
import { eq, sql } from "drizzle-orm"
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

export async function getProfileByHandle(handle: string): Promise<ProfileDetail | null> {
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
}
