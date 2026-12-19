# Board Starter

소규모 **게시판형 웹사이트**를 빠르게, 그러나 제대로 시작하기 위한 템플릿.
Next.js 16 + Supabase 위에서 인증·게시글·댓글·좋아요·신고/관리자·프로필을 갖춘 얇은 뼈대와, 이를 지키게 하는 **개발 철학 문서 + 린트 규칙**을 제공한다.

> 이 템플릿의 핵심은 코드가 아니라 [`CLAUDE.md`](./CLAUDE.md)의 철학이다. 기능은 지우고 바꿔도 되지만, 구조 원칙은 린트가 지켜준다.

## 철학 (세 줄)

- **AI로 빠르게, 그러나 대충 만들지 않는다.** 소규모 프로젝트에 맞는 직관적인 구조에, 보안·가독성·확장성의 기준선을 처음부터 깐다.
- **고정된 것은 Next.js + Supabase 둘뿐.** ORM·UI 라이브러리·폼·검색·결제 같은 나머지는 프로젝트마다 *그 시점의 골드 스탠다드*를 조사해서 고른다. 이 템플릿의 선택도 "만든 시점의 최적"일 뿐이며, 근거와 재검토 조건은 [`docs/decisions.md`](./docs/decisions.md)에 있다.
- **되돌리기 어려운 것(DB·보안·계층 구조)은 정석으로, 쉽게 바꿀 것(문구·세부 UI·성능 튜닝)은 프로토타입 우선으로.**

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

## 구조 한눈에

**기능 하나 = `features/<이름>/` 폴더 하나.** 지우면 그 기능만 사라지고 나머지는 멀쩡하다.

```
app/             라우트(페이지). 데이터를 가져와 화면에 넘기기만 한다 — 비즈니스 로직 없음
features/<x>/    기능 단위 수직 슬라이스 (auth · posts · comments · reports · profiles)
  queries.ts       읽기 (server-only)
  actions.ts       쓰기 ("use server", lib/action.ts 래퍼 사용)
  schema.ts        zod 입력 규칙 — 서버 검증의 단일 출처
  components/      UI. props만 받는다
components/      여러 기능이 같이 쓰는 UI (ui/ 기본 요소, layout/ 셸)
lib/             공통 코드 (action 래퍼, 인증, supabase, rate limit)
db/              Drizzle 스키마 + SQL 마이그레이션
e2e/ tests/      브라우저 E2E · 단위/DB 통합 테스트
```

```
읽기  page(app/) ─ queries.ts ─ DB          → 결과를 props로 컴포넌트에 전달
쓰기  폼 ─ actions.ts ─ lib/action.ts(① 로그인 ② zod 검증 ③ 실행) ─ DB ─ 화면 갱신
```

지켜지는 규칙 세 가지 (1번은 ESLint가 막는다):

1. **UI는 데이터 소스를 모른다.** `components/`는 DB·세션·queries를 import할 수 없다.
2. **모든 쓰기는 `lib/action.ts` 하나를 통과한다.** 인증·검증이 빠진 쓰기를 만들 수 없다.
3. **DB는 기본이 잠금이다.** 모든 테이블에 RLS가 켜져 있고 정책이 없어 브라우저에서 직접 접근할 수 없다. 서버 코드가 소유자·권한을 직접 확인한다.

자세한 내용은 [`docs/architecture.md`](./docs/architecture.md).

## AI와 함께 쓰기

1. 새 프로젝트에서 [`CONTEXT.md`](./CONTEXT.md)를 먼저 채운다 (무엇을, 누구를 위해, 핵심 기능). AI는 이 파일과 `CLAUDE.md`를 가장 먼저 읽는다.
2. 기능을 시킬 때는 "`features/posts`와 같은 모양으로 `<기능>`을 만들어줘"처럼 **가장 비슷한 기존 feature를 지목**한다. 규칙 문서보다 기존 코드를 따라 하는 쪽이 정확하다.
3. 끝났다는 기준은 `pnpm check` 통과다. (DB를 건드렸다면 통합 테스트도)
4. 새 기술을 고를 때는 이 템플릿의 선택을 따르지 말고 **그 시점의 표준을 조사**하게 한다. 바꿨다면 `docs/decisions.md`부터 고친다.

## 필요한 환경

Node 22 이상, pnpm 10, Supabase 계정. 통합·E2E 테스트에는 로컬 Postgres(테스트용 일회용 DB)가 필요하다.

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

1. Vercel에 리포지토리를 연결하고 `.env.example`의 값을 환경변수로 등록한다: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL`(배포 주소).
2. 마이그레이션은 로컬/CI에서 `pnpm db:migrate`로 적용한다 (`DATABASE_MIGRATION_URL` 필요).
3. Supabase → Authentication → URL Configuration의 Site URL과 Redirect URL에 **배포 주소**(`https://<도메인>/auth/callback`)를 추가한다. 빠뜨리면 로그인 후 복귀와 비밀번호 재설정 링크가 동작하지 않는다.
4. 공개 서비스라면 Supabase → Authentication → Attack Protection(CAPTCHA 등)에서 가입·로그인 시도 제한을 켠다. 글·댓글·신고의 도배 방지는 앱에 들어 있지만 가입·로그인 제한은 Supabase 설정이다.

## 알려진 한계

- 실제 Supabase 연동(이메일 발송·Google 로그인)은 이 템플릿 안에서 자동 검증되지 않는다. 연결 직후 가입 → 로그인 → 글쓰기를 한 번 직접 눌러 확인한다.
- 모든 페이지가 요청 시점에 렌더링되어 CDN 캐시가 없다. 소규모에는 충분하며, 병목이 생기면 `docs/architecture.md`의 캐시 절을 따른다.
- 검색·이미지 업로드·알림은 기본에 없다. 추가 절차는 [`docs/modules.md`](./docs/modules.md).
