# Decisions

이 템플릿의 주요 결정과 **재검토 조건**. 새 프로젝트를 시작할 때 "재검토 조건"에 해당하는지 훑어보고, 해당하면 더 나은 선택을 조사한다.
형식: 결정 — 이유 — 버린 대안 — 재검토 조건. (작성: 2026-12)

## 고정

**Next.js(App Router) + Supabase.** 사용자가 고정한 유일한 스택. 나머지는 프로젝트마다 다시 고른다.

## 구조

**`features/<x>/` 수직 슬라이스.** 한 기능이 한 폴더에 모여 AI와 사람이 맥락을 한 번에 본다. 기능을 지우면 폴더 하나만 지우면 된다.
대안: 기술 역할별 폴더(`components/ lib/data lib/actions` 가 도메인마다 흩어짐 — 기능 하나를 고치려면 4곳을 열어야 함).
재검토: feature 사이 import가 얽혀 순환이 생기거나, 한 feature가 1,500줄을 넘을 때.

**UI 계층 린트 강제.** 규칙을 문서에만 두면 시간이 지나며 무너진다. `no-restricted-imports`로 `components/`가 DB·세션·queries를 못 쓰게 막는다.
재검토: 규칙 때문에 우회 코드가 늘어나면 규칙을 고친다(우회하지 않는다).

**컴포넌트가 Server Action을 직접 import하는 것을 허용.** (이전 프로젝트의 "모든 액션을 props로 주입" 규칙에서 완화)
소규모에서 주입은 props 드릴링만 늘리고, 액션은 이미 교체 가능한 경계(`ActionResult` 반환)다. 폼처럼 동작이 바뀌어야 하는 곳만 `onSubmit` props를 쓴다.
재검토: 컴포넌트 단위 테스트(Storybook/RTL)를 본격 도입할 때.

**도메인 타입 매퍼 계층 없음.** queries가 화면에 필요한 모양으로 직접 select한다(Date는 RSC가 직렬화). 변환 코드와 중복 타입을 없앤다.
재검토: 외부 API 응답을 화면 모델로 바꿔야 할 때(그 경우에만 mapper).

## 데이터

**Drizzle ORM + postgres-js.** 타입 안전, 마이그레이션 SQL 생성, 서버리스 풀러(`prepare: false`)와 궁합. 쿼리는 relational API 대신 select/join을 써서 ORM 버전 변화에 덜 민감하게 했다.
대안: supabase-js 쿼리(복잡한 JOIN·트랜잭션이 불편, 타입 생성 별도), Prisma(무겁고 풀러 설정이 번거로움).
재검토: Drizzle v1 안정화 시 relations API 변경 확인 / Supabase가 공식 ORM 경로를 바꿀 때.

**마이그레이션은 drizzle-kit generate + migrate, SQL을 git에 커밋.** 이전 프로젝트는 대시보드에서 직접 적용해 이력이 코드에 없었다. 재현 가능한 DB가 우선.
재검토: Supabase CLI 로컬 스택(`supabase db`)을 팀에서 쓰기 시작하면 그쪽으로 통일 검토.

**제약은 DB에 둔다.** NOT NULL · check(길이) · unique · FK(+cascade). 앱 버그가 있어도 데이터는 깨지지 않는다. zod는 사용자에게 친절한 메시지를 주는 1차 관문.

**프로필 자동 생성은 DB 트리거.** 가입 경로(이메일/OAuth/관리자 초대)와 무관하게 항상 profiles가 존재한다고 가정할 수 있다.
재검토: 가입 시 추가 입력(약관 동의, 온보딩 폼)이 필수가 되면 앱 레벨 생성으로 바꾼다.

**`profiles`에 이메일 복제 안 함 · 관리자는 `role` 컬럼.** 이전의 "코드에 하드코딩한 이메일 허용목록"은 개인정보가 코드에 남고 배포 없이 못 바꾼다.

## 인증

**`proxy.ts`(Next 16에서 middleware 대체) + `getClaims()`.** 비대칭 JWT 키에서는 요청마다 Auth 서버 왕복 없이 서명을 검증한다.
재검토: 토큰 즉시 폐기가 필요한 서비스(결제·금융)는 `getUser()`.

**publishable key (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`).** Supabase의 새 키 체계. 기존 프로젝트의 anon 키를 쓰는 경우 같은 자리에 넣으면 동작한다.

## 도구

**rate limit은 "최근 행 수 세기".** Upstash 같은 외부 서비스 없이 DB 한 번 조회로 글·댓글·신고 도배를 막는다(사용자 수 소규모 가정). 재검토: 로그인 시도·API 단위 제한이나 초당 요청 제한이 필요해지면 전용 서비스(Upstash Ratelimit 등)를 조사한다.

**E2E는 Playwright + 가짜 인증 서버.** 실제 Supabase 없이 CI에서 재현 가능하게 돌리는 것이 목적이고, Supabase 자체는 검증 대상이 아니다. 재검토: Supabase CLI 로컬 스택(`supabase start`)을 CI에서 쓸 만큼 가벼워지면 가짜 서버를 걷어낸다.

**드롭다운·팝오버는 Radix.** 포커스 관리·키보드·접근성을 직접 구현하지 않는다(shadcn이 쓰는 같은 기반).

**의존성은 Dependabot 주간 PR.** 템플릿은 최신 메이저를 쓰므로 생태계 마찰이 생기면 `docs/decisions.md`의 고정 사유(예: TypeScript 6)를 갱신한다. `pnpm audit`의 drizzle-kit → esbuild 경고는 개발 도구 한정이라 수용했다(런타임 번들에 포함되지 않음).

**Server Action 래퍼를 직접 구현(`lib/action.ts`, 약 60줄).** 인증·검증·에러 변환만 필요해서 라이브러리 없이 충분하다.
재검토: 미들웨어 체인·rate limit·클라이언트 훅이 필요해지면 `next-safe-action`을 도입한다.

**zod 4 · Tailwind 4 · shadcn 스타일 토큰 · next-themes · sonner · lucide.** 시장 표준. UI 기본 요소는 필요한 만큼만 직접 두고, 더 필요하면 `npx shadcn@latest add <컴포넌트>`(components.json 설정됨).

**TypeScript 6.** typescript-eslint가 7.x를 아직 지원하지 않아 고정했다(2026-12 기준). 재검토: typescript-eslint가 TS 7을 지원하면 올린다.

**Prettier + ESLint(next) 분리.** 포맷은 Prettier가 전담(`eslint-config-prettier`로 충돌 제거). AI가 쓴 코드의 스타일이 항상 같도록 `pnpm check`에 포함.

**i18n·DM·팔로우·AI 검색·이미지 업로드는 기본 제외.** 쓰지 않는 프로젝트에게는 짐이다. 필요할 때 `docs/modules.md`의 절차로 추가한다.
