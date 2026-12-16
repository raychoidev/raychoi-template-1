# Board Starter

소규모 **게시판형 웹사이트**를 빠르게, 그러나 제대로 시작하기 위한 템플릿.
Next.js 16 + Supabase 위에서 인증·게시글·댓글·좋아요·신고/관리자·프로필을 갖춘 얇은 뼈대와, 이를 지키게 하는 **개발 철학 문서 + 린트 규칙**을 제공한다.

> 이 템플릿의 핵심은 코드가 아니라 [`CLAUDE.md`](./CLAUDE.md)의 철학이다. 기능은 지우고 바꿔도 되지만, 구조 원칙은 린트가 지켜준다.

## 포함된 것

| 영역   | 내용                                                                                                                 |
| ------ | -------------------------------------------------------------------------------------------------------------------- |
| 인증   | 이메일/비밀번호 + Google 로그인, 비밀번호 재설정, 세션 갱신(`proxy.ts`), 보호 경로, 로그인 후 복귀                   |
| 게시판 | 글 작성·수정·삭제·목록(페이지네이션)·상세, 좋아요(낙관적 업데이트)                                                   |
| 댓글   | 댓글 + 답글(1단계), 삭제                                                                                             |
| 운영   | 신고(글/댓글) → 관리자 신고 목록·상태 필터·변경, 관리자는 모든 글/댓글 삭제 가능, 글·댓글·신고 도배 방지(rate limit) |
| 프로필 | 공개 프로필 페이지(`/u/handle`), 설정(핸들·이름·소개), 가입 시 자동 생성                                             |
| 기반   | Drizzle 스키마·마이그레이션, 전 테이블 RLS, Server Action 래퍼, SEO(sitemap/robots), 다크 모드                       |
| 품질   | 타입체크·ESLint(구조 규칙)·Prettier·Vitest(순수 로직 + 실제 DB 통합 테스트)·Playwright E2E·CI                        |

의도적으로 **뺀 것**(i18n, DM, 팔로우, AI 검색, 이미지 업로드, 알림, 약관 페이지)은 [`docs/modules.md`](./docs/modules.md)에 추가 절차가 있다.

## 시작하기

### 1. 이 템플릿으로 새 프로젝트 만들기

GitHub에서 이 리포지토리를 **Template repository**로 설정(Settings → General)한 뒤 "Use this template"로 새 리포를 만든다.
그다음 아래를 바꾼다.

- `package.json`의 `name`, `lib/site.ts`의 `siteName` / `siteDescription`
- `CONTEXT.md` 채우기 (제품 맥락 — AI가 가장 먼저 읽는다)

### 2. Supabase 준비

1. [Supabase](https://supabase.com)에서 프로젝트 생성.
2. Project Settings → API에서 **Project URL**과 **Publishable key**를 복사.
3. Project Settings → Database → Connection string에서
   - **Transaction pooler** URL → `DATABASE_URL` (앱 런타임)
   - **Direct connection**(IPv6 불가 환경이면 **Session pooler**) URL → `DATABASE_MIGRATION_URL` (마이그레이션)
4. Authentication → URL Configuration: Site URL과 Redirect URL에 `http://localhost:3000/auth/callback`(배포 후에는 배포 주소도) 추가.
5. (선택) Authentication → Providers → Google 활성화. 이메일 인증을 끄면 가입 즉시 로그인된다.

### 3. 실행

```bash
pnpm install
cp .env.example .env.local     # 값 채우기
pnpm db:migrate                # 테이블 · RLS · 가입 트리거 적용
pnpm dev                       # http://localhost:3000
```

### 4. 관리자 지정

가입한 뒤 Supabase SQL Editor에서 한 번 실행한다. (앱에는 role을 바꾸는 경로가 없다)

```sql
update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'you@example.com');
```

## 개발

```bash
pnpm check          # typecheck + lint + format:check + test (커밋 전)
pnpm test:watch
pnpm db:generate    # db/schema 변경 후 마이그레이션 SQL 생성
```

### DB 통합 테스트

`tests/*.int.test.ts`는 `TEST_DATABASE_URL`이 있을 때만 돈다. **스키마를 통째로 초기화하므로 일회용 DB를 쓴다**(DB 이름에 `test` 포함 필수).
Supabase의 `auth` 스키마는 `tests/stub-supabase-auth.sql`의 최소 스텁으로 대체되고, 실제 마이그레이션(가입 트리거 포함)이 적용된다.

```bash
createdb starter_test
TEST_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/starter_test pnpm test
```

### E2E 테스트 (Playwright)

`e2e/board.spec.ts`는 로그인 → 글쓰기 → 좋아요 → 댓글 → 신고 → 관리자 처리 흐름을 실제 브라우저로 돌린다.
운영과 같은 빌드를 띄우고, Supabase Auth는 가짜 서버(`e2e/support/mock-auth-server.mjs`)로 대체한다. **우리 앱의 흐름만 검증**하며, 실제 이메일 발송·Google OAuth·토큰 서명은 검증하지 않는다 → 새 프로젝트에 Supabase를 연결한 뒤 한 번은 직접 눌러 확인한다.

```bash
pnpm exec playwright install chromium   # 최초 1회
createdb starter_e2e_test
E2E_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/starter_e2e_test pnpm test:e2e
```

### 새 기능 추가

`docs/architecture.md`의 "새 feature 추가 레시피"를 따른다. 가장 가까운 기존 feature(`features/posts`)를 모델로 삼는다.

## 문서

| 문서                                             | 내용                                                             |
| ------------------------------------------------ | ---------------------------------------------------------------- |
| [`CLAUDE.md`](./CLAUDE.md)                       | 개발 철학 · 판단 원칙 · 작업 방식 (AI와 사람 모두의 기준)        |
| [`CONTEXT.md`](./CONTEXT.md)                     | 제품 맥락 양식 — 새 프로젝트에서 가장 먼저 채운다                |
| [`docs/architecture.md`](./docs/architecture.md) | 데이터 흐름 · 의존 규칙 · 보안 모델 · DB 규칙 · 기능 추가 레시피 |
| [`docs/decisions.md`](./docs/decisions.md)       | 주요 결정의 이유와 **재검토 조건**                               |
| [`docs/modules.md`](./docs/modules.md)           | 선택 모듈 추가 가이드                                            |

## 배포

Vercel에 리포지토리를 연결하고 `.env.example`의 값을 환경변수로 등록한다. 마이그레이션은 로컬/CI에서 `pnpm db:migrate`로 적용한다.
