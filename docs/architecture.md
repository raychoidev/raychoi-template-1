# Architecture

"무엇이 무엇을 아는가"를 정의한다. 원칙은 `CLAUDE.md`, 결정의 근거는 `docs/decisions.md`.

## 1. 데이터 흐름

```
읽기   page(app/) ──▶ features/x/queries.ts ──▶ Drizzle ──▶ Postgres
         │  props
         ▼
       features/x/components/*  (UI. 데이터 소스를 모른다)

쓰기   components (client) ──▶ features/x/actions.ts ──▶ lib/action.ts 래퍼 ──▶ Drizzle
                                  (인증 → zod 검증 → 핸들러 → 결과/redirect)
```

- **page는 조합자다.** 세션(`getViewer`)을 확인하고, queries를 호출하고, 결과를 컴포넌트에 props로 넘긴다. 로직을 두지 않는다.
- **queries는 세션을 몰래 읽지 않는다.** `viewerId`를 인자로 받는다. 누구의 시점인지 호출부에 드러나고, 세션 없이 테스트할 수 있다.
- **actions는 `lib/action.ts`의 래퍼로만 만든다.** `publicAction` / `userAction` / `adminAction`. 인증 확인 → zod 검증 → 실행 → 예외를 `ActionResult`로 변환.
  예상된 실패는 `throw new ActionError("사용자에게 보여줄 문장")`, 그 외 예외는 일반 문구로 가려지고 서버 로그에만 남는다.
- **컴포넌트는 actions를 직접 import해도 된다.** Server Action은 "앱의 쓰기 API"이지 데이터 소스 구현이 아니다.
  다만 재사용 폼처럼 동작을 바꿔 끼워야 할 때는 `PostForm`처럼 `onSubmit` props로 받는다.
- 클라이언트는 `hooks/use-action.ts`로 호출한다(pending / 에러 / 필드 에러). redirect하는 액션은 성공 시 페이지가 이동한다.

## 2. 의존 방향 (ESLint가 강제)

| 위치                                              | import 금지                                                                                                            |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `components/`, `hooks/`, `features/*/components/` | `@/db`, `drizzle-orm`, `postgres`, `@/lib/supabase/server`, `@/lib/auth/session`·`guards`, `**/queries`, `server-only` |
| `features/**` (components 제외)                   | 다른 feature의 `queries` · `actions` (`@/features/*/queries`, `@/features/*/actions`)                                  |

- feature 사이는 **UI 컴포넌트 · types · constants**로만 결합한다. 서로의 데이터 로직은 page에서 조합한다.
- 같은 feature 안에서는 상대 경로(`./queries`)를 쓴다.
- 순환 의존 금지. 지금의 방향: `posts → reports, profiles` / `comments → reports, profiles` (reports·profiles는 다른 feature에 의존하지 않는다).
- 여러 feature가 쓰는 UI가 3곳 이상 확인되면 `components/`로 올린다. 미리 올리지 않는다.

## 3. 새 feature 추가 레시피

예: "공지사항(notices)"

1. `db/schema/notices.ts` — 테이블 정의. **제약은 DB에 둔다**(NOT NULL, check 길이, unique, FK + `onDelete`). `.enableRLS()`를 붙인다. `db/schema/index.ts`에 export.
2. `pnpm db:generate` → 생성된 SQL을 읽어 확인 → `pnpm db:migrate`.
3. `features/notices/constants.ts`(제한값) → `schema.ts`(zod; 길이 제한은 constants와 DB check에 맞춘다).
4. `queries.ts` — 읽기. `viewerId` 인자. 집계는 서브쿼리/JOIN으로 한 번에(N+1 금지). 목록은 반드시 `limit`.
5. `actions.ts` — `userAction(schema, handler)`. 소유자/관리자 확인은 `assertOwnerOrAdmin`. 변경 후 `revalidatePath`.
6. `components/` — props만 받는 UI. 빈 상태·에러 상태 포함.
7. `app/.../page.tsx` — 세션 확인 + queries 호출 + 조합. 보호 경로면 `lib/supabase/proxy.ts`의 `PROTECTED_PREFIXES`에 추가하고 page에서도 `requireViewerForPage`로 한 번 더 검증한다.
8. 테스트 — 순수 로직은 `*.test.ts`, DB가 걸린 동작은 `tests/*.int.test.ts`.
9. `pnpm check` + 실제 화면에서 한 번 눌러 본다.

## 4. 인증 · 인가 · 보안 모델

- **인증**: Supabase Auth. `proxy.ts`(→ `lib/supabase/proxy.ts`)가 요청마다 세션 쿠키를 갱신하고 보호 경로를 가드한다.
  서버에서의 신원은 `getViewer()`(`getClaims()`로 JWT 서명 검증 + profiles 조회, 요청당 1회 캐시)로 얻는다.
- **인가**: 서버 코드가 책임진다. Drizzle 연결은 DB 소유 역할이라 RLS를 우회하므로, **모든 쓰기 액션이 소유자/역할을 직접 확인**한다.
- **RLS**: 모든 테이블에 켜져 있고 정책이 없다 → Supabase Data API(브라우저의 anon 키)로는 아무것도 읽고 쓸 수 없다.
  나중에 클라이언트에서 직접 읽어야 하는 기능(Realtime 등)을 추가할 때만 _그 테이블에 한해_ 최소 정책을 추가한다.
- **역할**: `profiles.role`(`user` | `admin`). 관리자 지정은 SQL로만 한다(README 참고). 앱에서 role을 바꾸는 경로는 없다.
- **입력**: 길이·형식 제한은 zod(서버)와 DB check 제약(최후 방어선)이 같은 값을 쓴다. 폼의 `maxLength`는 편의일 뿐 보안이 아니다.
- **rate limit**: 글·댓글·신고는 최근 N분간 본인이 만든 행 수를 세어 제한한다(`lib/rate-limit.ts`, 추가 인프라 없음). 가입·로그인 시도 제한은 Supabase Auth 설정(Attack Protection)에서 켠다.
- **가입 트리거 입력 정리**: 가입 메타데이터의 이름·아바타 URL은 트리거가 길이·https 여부를 검사해 복사한다(클라이언트가 가입 API를 직접 호출해도 안전).
- **오픈 리다이렉트**: `next` 파라미터는 항상 `safeNextPath`를 통과한다.
- **프로필 자동 생성**: `auth.users` INSERT 트리거(`handle_new_user`, `db/migrations/0001_*`). 이메일은 `profiles`에 복제하지 않는다.

## 5. DB 규칙

- 스키마의 단일 출처는 `db/schema/*.ts`. 마이그레이션은 `drizzle-kit generate`가 만들고 `db/migrations/`에 커밋한다. 이미 적용된 마이그레이션 파일은 수정하지 않는다(새로 만든다).
- 트리거·함수처럼 Drizzle이 표현하지 못하는 SQL은 `pnpm db:generate --custom --name <이름>`으로 빈 마이그레이션을 만들어 직접 쓴다.
- 앱 런타임은 Supabase **Transaction pooler** URL(`DATABASE_URL`), 마이그레이션은 **Direct/Session** URL(`DATABASE_MIGRATION_URL`).
- 신고처럼 "여러 종류를 가리키는" 관계는 `target_type/target_id`(FK 없음) 대신 **종류별 nullable FK + check**로 만든다. 고아 데이터와 cascade 누락을 막는다.
- 페이지네이션은 `limit + 1` 조회 방식(COUNT 없음). 수십만 건을 넘기면 keyset(커서) 방식으로 바꾼다.

## 6. 렌더링과 캐시

- 루트 레이아웃이 세션을 읽으므로 모든 페이지가 요청 시점에 렌더링된다(`ƒ Dynamic`). 소규모 게시판에는 충분하다.
  공개 페이지의 CDN 캐시가 필요해지면 Cache Components/PPR 도입을 조사한다 — 병목이 생기기 전에는 하지 않는다.
- 변경 후에는 `revalidatePath`로 해당 경로를 갱신한다. 좋아요처럼 즉각 반응이 필요한 곳만 `useOptimistic`을 쓴다.

## 7. 알려진 동작

- `notFound()`는 응답이 스트리밍을 시작한 뒤에는 HTTP 200으로 나가고, 대신 Next가 `<meta name="robots" content="noindex">`를 넣는다(공식 동작). 검색 노출에는 영향이 없다.
- 레거시 대칭키(HS256) 프로젝트에서는 `getClaims()`가 로컬 검증 대신 Auth 서버 왕복(`getUser`)으로 대체된다. 동작은 같고 요청당 지연만 늘어난다. 비대칭 키로 전환하면 사라진다.
- `getClaims()`는 JWT를 로컬 검증하므로 토큰 폐기(강제 로그아웃·차단)가 JWT 만료(기본 1시간)까지 늦게 반영될 수 있다. 즉시 반영이 필요한 기능은 `supabase.auth.getUser()`를 쓴다.

## 8. 테스트 전략

- **순수 로직**(스키마, 트리 빌더, 리다이렉트 검증, 페이지네이션): `*.test.ts`, 빠르고 DB 없음.
- **DB가 걸린 동작**(제약, 트리거, 집계, 권한): `tests/*.int.test.ts`. `TEST_DATABASE_URL`이 있을 때만 실행되고, 실제 마이그레이션을 적용한 Postgres에서 돈다.
  세션·Next API는 `tests/setup.ts`에서 대체하므로 Supabase 없이 액션 전체(인증·검증·권한·DB)를 검증한다.
- **E2E**: `e2e/*.spec.ts`(Playwright). 핵심 사용자 흐름만, 운영 빌드 + 가짜 Supabase Auth 서버로 돌린다. Supabase 자체(메일·OAuth·토큰 서명)는 검증하지 않으므로 실제 연결 후 수동 확인이 필요하다.
  시나리오는 "깨지면 서비스가 멈추는 흐름"만 둔다. 화면 세부는 넣지 않는다(문구가 바뀔 때마다 깨진다).
