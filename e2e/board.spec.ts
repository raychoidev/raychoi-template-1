import { expect, test, type Page } from "@playwright/test"
import { PASSWORD, USERS } from "./support/users.mjs"

/**
 * 핵심 사용자 흐름 시나리오. 한 DB 상태를 이어서 쓰므로 순서대로 실행된다(playwright.config.ts: workers 1).
 * 인증 서버는 가짜(e2e/support/mock-auth-server.mjs)라서, 이 테스트는 "우리 앱의 흐름"만 검증한다.
 */
test.describe.configure({ mode: "serial" })

let postUrl = ""

async function login(page: Page, email: string, next = "") {
  await page.goto(`/login${next}`)
  await page.getByLabel("이메일").fill(email)
  await page.getByLabel("비밀번호").fill(PASSWORD)
  await page.getByRole("button", { name: "로그인", exact: true }).click()
}

test("작성자: 보호 경로 → 로그인 → 글 → 좋아요 → 댓글 → 설정", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("console", (m) => m.type() === "error" && errors.push(`${m.text()} @ ${m.location().url}`))

  await page.goto("/posts/new")
  await expect(page).toHaveURL(/\/login\?next=%2Fposts%2Fnew/)

  await page.getByLabel("이메일").fill(USERS.alice.email)
  await page.getByLabel("비밀번호").fill("wrong-password")
  await page.getByRole("button", { name: "로그인", exact: true }).click()
  await expect(page.getByText("이메일 또는 비밀번호가 올바르지 않습니다.")).toBeVisible()

  await page.getByLabel("비밀번호").fill(PASSWORD)
  await page.getByRole("button", { name: "로그인", exact: true }).click()
  await expect(page).toHaveURL("/posts/new")

  await page.getByLabel("제목").fill("E2E 테스트 글")
  await page.getByLabel("내용").fill("본문입니다\n두 번째 줄")
  await page.getByRole("button", { name: "등록" }).click()
  await expect(page).toHaveURL(/\/posts\/[0-9a-f-]{36}$/)
  postUrl = page.url()
  await expect(page.getByRole("heading", { name: "E2E 테스트 글" })).toBeVisible()
  expect(await page.locator("article div.whitespace-pre-wrap").innerText()).toContain("\n")

  // 좋아요: 낙관적 업데이트 + 서버 반영
  // 낙관적 UI는 서버 응답 전에 바뀌므로, 액션 요청이 끝난 뒤에 새로고침해야 "서버 반영"을 검증할 수 있다.
  const likeRequest = page.waitForResponse((r) => r.request().method() === "POST" && r.url() === page.url())
  await page.locator("button[aria-pressed]").click()
  await expect(page.locator("button[aria-pressed='true']")).toHaveText("1")
  await likeRequest
  await page.reload()
  await expect(page.locator("button[aria-pressed='true']")).toHaveCount(1)

  // 댓글·답글
  const commentBox = page.getByPlaceholder("댓글을 입력하세요")
  await commentBox.fill("첫 댓글입니다")
  await page.getByRole("button", { name: "등록" }).click()
  await expect(page.getByText("첫 댓글입니다")).toBeVisible()
  await expect(commentBox).toHaveValue("")
  await page.getByText("답글", { exact: true }).click()
  await page.getByPlaceholder("답글을 입력하세요").fill("스스로 답글")
  await page.getByRole("button", { name: "등록" }).last().click()
  await expect(page.getByText("스스로 답글")).toBeVisible()

  // 사용자 메뉴: 이동하면 메뉴가 닫힌다
  await page.getByRole("button", { name: /메뉴/ }).click()
  await page.getByRole("menuitem", { name: "설정" }).click()
  await expect(page).toHaveURL("/settings")
  await expect(page.getByRole("menuitem", { name: "설정" })).toHaveCount(0)

  // 프로필 수정: 성공 토스트 / 필드 에러
  await page.getByLabel("이름").fill("앨리스")
  await page.getByLabel("소개").fill("안녕하세요")
  await page.getByRole("button", { name: "저장" }).click()
  await expect(page.getByText("저장했습니다.")).toBeVisible()
  await page.getByLabel(/핸들/).fill("A!")
  await page.getByRole("button", { name: "저장" }).click()
  await expect(page.getByText("소문자·숫자·밑줄 3~20자로 입력해 주세요.")).toBeVisible()

  // 로그아웃 후 보호 경로는 다시 막힌다
  await page.goto("/")
  await page.getByRole("button", { name: /메뉴/ }).click()
  await page.getByRole("menuitem", { name: "로그아웃" }).click()
  await expect(page.getByRole("link", { name: "로그인" }).first()).toBeVisible()
  await page.goto("/settings")
  await expect(page).toHaveURL(/\/login/)

  expect(errors).toEqual([])
})

test("다른 사용자: 권한 없는 버튼 숨김 · 신고 · 관리자 화면 차단", async ({ page }) => {
  await login(page, USERS.bob.email)
  await expect(page).toHaveURL("/")
  await page.goto(postUrl)

  await expect(page.getByRole("link", { name: "수정" })).toHaveCount(0)
  await expect(page.getByRole("button", { name: "삭제", exact: true })).toHaveCount(0)

  await page.getByRole("button", { name: "신고", exact: true }).first().click()
  await page.getByLabel("스팸·광고").check()
  await page.getByPlaceholder("상세 내용 (선택)").fill("광고 같아요")
  await page.getByRole("button", { name: "신고하기" }).click()
  await expect(page.getByText("신고가 접수되었습니다.")).toBeVisible()
  await expect(page.getByRole("button", { name: "신고하기" })).toHaveCount(0)

  await page.getByRole("button", { name: "신고", exact: true }).first().click()
  await page.getByRole("button", { name: "신고하기" }).click()
  await expect(page.getByText("이미 신고한 대상입니다.")).toBeVisible()

  await page.goto("/admin/reports")
  await expect(page).toHaveURL("/")
  await expect(page.getByText("신고 관리")).toHaveCount(0)
})

test("관리자: 신고 처리 · 상태 필터 · 남의 글 삭제", async ({ page }) => {
  await login(page, USERS.admin.email)
  await expect(page).toHaveURL("/")
  await page.goto("/admin/reports")
  await expect(page.getByText("E2E 테스트 글").first()).toBeVisible()

  await page.getByLabel("처리 상태").first().selectOption("resolved")
  await expect(page.getByText("상태를 변경했습니다.")).toBeVisible()
  await page.reload()
  await expect(page.getByText("E2E 테스트 글")).toHaveCount(0) // 기본 목록은 대기 건만
  await page.getByRole("link", { name: "처리 완료" }).click()
  await expect(page.getByText("E2E 테스트 글").first()).toBeVisible()

  // 관리자는 남의 글을 삭제할 수만 있고 수정할 수는 없다
  await page.goto(postUrl)
  await expect(page.getByRole("link", { name: "수정" })).toHaveCount(0)
  page.once("dialog", (dialog) => dialog.accept())
  await page.getByRole("button", { name: "삭제", exact: true }).first().click()
  await expect(page).toHaveURL("/")
  await expect(page.getByText("E2E 테스트 글")).toHaveCount(0)

  await page.goto(postUrl)
  await expect(page.getByText("페이지를 찾을 수 없습니다")).toBeVisible()
})

test("비로그인: 가입 · 비밀번호 찾기 안내", async ({ page }) => {
  await page.goto("/signup")
  await page.getByLabel("이메일").fill("new@example.com")
  await page.getByLabel("비밀번호 (8자 이상)").fill(PASSWORD)
  await page.getByLabel("비밀번호 확인").fill(PASSWORD)
  await page.getByRole("button", { name: "가입하기" }).click()
  await expect(page.getByText("이메일을 확인해 주세요")).toBeVisible()

  await page.goto("/forgot-password")
  await page.getByLabel("가입한 이메일").fill("anyone@example.com")
  await page.getByRole("button", { name: "재설정 메일 보내기" }).click()
  await expect(page.getByText("재설정 링크를 보냈습니다")).toBeVisible()
})
