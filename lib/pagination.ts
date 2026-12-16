export const PAGE_SIZE = 20

/** 쿼리스트링의 page 값을 1 이상의 정수로 정규화한다. 비정상 값은 1페이지. */
export function parsePage(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value
  const page = Number(raw)
  return Number.isInteger(page) && page >= 1 ? Math.min(page, 10_000) : 1
}

/** limit+1개를 조회해 다음 페이지 존재 여부를 COUNT 없이 판단한다. */
export function slicePage<T>(rows: T[]): { items: T[]; hasNext: boolean } {
  return { items: rows.slice(0, PAGE_SIZE), hasNext: rows.length > PAGE_SIZE }
}
