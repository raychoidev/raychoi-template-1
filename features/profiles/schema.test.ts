import { describe, expect, it } from "vitest"
import { updateProfileSchema } from "./schema"

describe("updateProfileSchema", () => {
  it("핸들은 소문자로 정규화하고 빈 이름/소개는 null로 바꾼다", () => {
    expect(updateProfileSchema.parse({ handle: " Ray_Dev ", displayName: "  ", bio: "" })).toEqual({
      handle: "ray_dev",
      displayName: null,
      bio: null,
    })
  })

  it("형식에 맞지 않는 핸들을 거부한다", () => {
    for (const handle of ["ab", "has space", "한글핸들", "a".repeat(21), "dash-es"]) {
      expect(updateProfileSchema.safeParse({ handle, displayName: "", bio: "" }).success).toBe(false)
    }
  })
})
