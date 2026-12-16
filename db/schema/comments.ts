import { sql } from "drizzle-orm"
import { type AnyPgColumn, check, index, pgTable, text, uuid } from "drizzle-orm/pg-core"
import { timestamps } from "./_columns"
import { posts } from "./posts"
import { profiles } from "./profiles"

/** 댓글. parentId가 있으면 답글이다. 깊이는 1단계로 제한한다(앱 로직에서 강제). */
export const comments = pgTable(
  "comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    authorId: uuid("author_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id").references((): AnyPgColumn => comments.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    ...timestamps,
  },
  (t) => [
    index("comments_post_id_created_at_idx").on(t.postId, t.createdAt),
    index("comments_parent_id_idx").on(t.parentId),
    index("comments_author_created_at_idx").on(t.authorId, t.createdAt.desc()),
    check("comments_body_length", sql`char_length(${t.body}) between 1 and 2000`),
  ],
).enableRLS()
