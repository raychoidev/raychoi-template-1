/* 사이트 전역 상수 — metadata, sitemap, robots, OAuth 리다이렉트가 공유한다. 프로젝트 시작 시 여기부터 바꾼다. */

export const siteName = "Board Starter"
export const siteDescription = "소규모 게시판형 웹사이트를 빠르게 시작하기 위한 스타터"
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "")
