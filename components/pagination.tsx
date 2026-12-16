import Link from "next/link"
import { Button } from "@/components/ui/button"

type PaginationProps = { page: number; hasNext: boolean; basePath: string }

/** 이전/다음 페이지 링크. `?page=N` 쿼리스트링 방식이라 서버 렌더링만으로 동작한다. */
export function Pagination({ page, hasNext, basePath }: PaginationProps) {
  if (page === 1 && !hasNext) return null
  const href = (target: number) => (target === 1 ? basePath : `${basePath}?page=${target}`)

  return (
    <nav className="flex items-center justify-center gap-3 pt-6" aria-label="페이지 이동">
      {page > 1 ? (
        <Button asChild variant="outline" size="sm">
          <Link href={href(page - 1)}>이전</Link>
        </Button>
      ) : null}
      <span className="text-sm text-muted-foreground">{page} 페이지</span>
      {hasNext ? (
        <Button asChild variant="outline" size="sm">
          <Link href={href(page + 1)}>다음</Link>
        </Button>
      ) : null}
    </nav>
  )
}
