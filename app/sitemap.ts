import { desc } from "drizzle-orm"
import type { MetadataRoute } from "next"
import { db } from "@/db"
import { posts } from "@/db/schema"
import { siteUrl } from "@/lib/site"

// DB를 읽으므로 빌드 시점이 아니라 요청 시점에 생성한다.
export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const recent = await db
    .select({ id: posts.id, updatedAt: posts.updatedAt })
    .from(posts)
    .orderBy(desc(posts.createdAt))
    .limit(1000)
  return [
    { url: siteUrl, changeFrequency: "daily" },
    ...recent.map((post) => ({ url: `${siteUrl}/posts/${post.id}`, lastModified: post.updatedAt })),
  ]
}
