"use client"

/** 루트 레이아웃 자체가 실패했을 때의 최후 방어선. 자체 <html>/<body>가 필요하다. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="ko">
      <body style={{ fontFamily: "system-ui, sans-serif", textAlign: "center", padding: "5rem 1rem" }}>
        <h1>문제가 발생했습니다</h1>
        <button onClick={reset}>다시 시도</button>
      </body>
    </html>
  )
}
