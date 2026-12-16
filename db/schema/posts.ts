import { sql } from "drizzle-orm"
import { check, index, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core"
import { timestamps } from "./_columns"
import { profiles } from "./profiles"

export const posts = pgTable(
  "posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    authorId: uuid("author_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    body: text("body").notNull(),
    ...timestamps,
  },
  (t) => [
    index("posts_created_at_idx").on(t.createdAt.desc()),
    // 프로필의 글 목록 + 작성 빈도 제한(rate limit) 조회에 쓰인다.
    index("posts_author_created_at_idx").on(t.authorId, t.createdAt.desc()),
    check("posts_title_length", sql`char_length(${t.title}) between 1 and 120`),
    check("posts_body_length", sql`char_length(${t.body}) between 1 and 10000`),
  ],
).enableRLS()

/** 좋아요. 한 사용자가 글 하나에 한 번만 누를 수 있다(복합 PK). */
export const postLikes = pgTable(
  "post_likes",
  {
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.postId, t.profileId] }), index("post_likes_profile_id_idx").on(t.profileId)],
).enableRLS()
