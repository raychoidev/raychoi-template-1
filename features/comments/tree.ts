import type { CommentNode } from "./types"

type FlatComment = Omit<CommentNode, "replies"> & { parentId: string | null }

/**
 * 평평한 댓글 목록(작성순)을 "댓글 → 답글" 트리로 만든다. 순수 함수.
 * 깊이는 1단계만 지원한다. 부모를 찾을 수 없는 답글(비정상 데이터)은 최상위로 올려 사라지지 않게 한다.
 */
export function buildCommentTree(flat: FlatComment[]): CommentNode[] {
  const topLevel = new Map<string, CommentNode>()
  const roots: CommentNode[] = []

  for (const { parentId, ...comment } of flat) {
    const node: CommentNode = { ...comment, replies: [] }
    const parent = parentId ? topLevel.get(parentId) : undefined
    if (parent) {
      parent.replies.push(node)
    } else {
      topLevel.set(node.id, node)
      roots.push(node)
    }
  }
  return roots
}
