const formatter = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Seoul" })

/** 서버/클라이언트 모두 같은 결과가 나오도록 타임존을 고정해 하이드레이션 불일치를 막는다. */
export function Time({ date }: { date: Date }) {
  return <time dateTime={date.toISOString()}>{formatter.format(date)}</time>
}
