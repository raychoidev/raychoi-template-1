"use server"

import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { db } from "@/db"
import { profiles } from "@/db/schema"
import { ActionError, userAction } from "@/lib/action"
import { isUniqueViolation } from "@/lib/db-errors"
import { updateProfileSchema } from "./schema"

export const updateProfile = userAction(updateProfileSchema, async ({ input, user }) => {
  try {
    await db.update(profiles).set(input).where(eq(profiles.id, user.id))
  } catch (error) {
    if (isUniqueViolation(error)) throw new ActionError("이미 사용 중인 핸들입니다.")
    throw error
  }
  revalidatePath("/", "layout")
  return { handle: input.handle }
})
