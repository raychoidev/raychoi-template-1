import { sql } from "drizzle-orm"
import { check, pgEnum, pgTable, text, uuid } from "drizzle-orm/pg-core"
import { authUsers } from "drizzle-orm/supabase"
import { USER_ROLES } from "../../lib/auth/viewer"
import { timestamps } from "./_columns"

export const userRole = pgEnum("user_role", USER_ROLES)

/**
 * 공개 프로필. auth.users와 1:1이며, 가입 시 DB 트리거(handle_new_user)가 자동 생성한다.
 * 이메일 등 민감 정보는 auth.users에만 두고 여기에 복제하지 않는다.
 */
export const profiles = pgTable(
  "profiles",
  {
    id: uuid("id")
      .primaryKey()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    handle: text("handle").notNull().unique(),
    displayName: text("display_name"),
    avatarUrl: text("avatar_url"),
    bio: text("bio"),
    role: userRole("role").notNull().default("user"),
    ...timestamps,
  },
  (t) => [
    check("profiles_handle_format", sql`${t.handle} ~ '^[a-z0-9_]{3,20}$'`),
    check("profiles_display_name_length", sql`char_length(${t.displayName}) <= 50`),
    check("profiles_bio_length", sql`char_length(${t.bio}) <= 300`),
    // 외부 이미지는 https만, 길이 제한. (가입 메타데이터는 사용자가 임의로 채울 수 있다)
    check(
      "profiles_avatar_url_format",
      sql`char_length(${t.avatarUrl}) <= 500 and ${t.avatarUrl} ~ '^https://[^[:space:]]+$'`,
    ),
  ],
).enableRLS()
