import { describe, expect, it } from "vitest"
import { PAGE_SIZE, parsePage, slicePage } from "./pagination"

describe("parsePage", () => {
  it("유효한 값은 그대로", () => expect(parsePage("3")).toBe(3))
  it("비정상 값은 1페이지", () => {
    for (const bad of [undefined, "", "0", "-2", "1.5", "abc", "NaN"]) expect(parsePage(bad)).toBe(1)
  })
  it("배열이면 첫 값을 쓴다", () => expect(parsePage(["2", "5"])).toBe(2))
  it("터무니없이 큰 값은 상한으로 제한한다", () => expect(parsePage("999999999")).toBe(10_000))
})

describe("slicePage", () => {
  it("PAGE_SIZE+1개면 다음 페이지가 있고 PAGE_SIZE개만 반환", () => {
    const rows = Array.from({ length: PAGE_SIZE + 1 }, (_, i) => i)
    const { items, hasNext } = slicePage(rows)
    expect(items).toHaveLength(PAGE_SIZE)
    expect(hasNext).toBe(true)
  })
  it("PAGE_SIZE 이하면 다음 페이지 없음", () => {
    expect(slicePage([1, 2, 3])).toEqual({ items: [1, 2, 3], hasNext: false })
  })
})
