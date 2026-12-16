import { describe, expect, it } from "vitest"
import { buildCommentTree } from "./tree"

const author = { id: "u1", handle: "ray", displayName: null, avatarUrl: null }
const at = (n: number) => new Date(2026, 0, n)
const c = (id: string, parentId: string | null, day: number) => ({ id, parentId, body: id, createdAt: at(day), author })

describe("buildCommentTree", () => {
  it("답글을 부모 아래로 묶고 작성 순서를 유지한다", () => {
    const tree = buildCommentTree([c("a", null, 1), c("b", null, 2), c("a1", "a", 3), c("a2", "a", 4)])
    expect(tree.map((n) => n.id)).toEqual(["a", "b"])
    expect(tree[0]!.replies.map((n) => n.id)).toEqual(["a1", "a2"])
    expect(tree[1]!.replies).toEqual([])
  })

  it("부모를 찾을 수 없는 답글은 최상위로 올려 사라지지 않게 한다", () => {
    const tree = buildCommentTree([c("orphan", "missing", 1)])
    expect(tree.map((n) => n.id)).toEqual(["orphan"])
  })

  it("빈 목록", () => expect(buildCommentTree([])).toEqual([]))
})
