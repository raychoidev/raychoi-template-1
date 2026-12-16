# Optional modules

기본 템플릿에 **넣지 않은** 기능들. 필요한 프로젝트에서만, 아래 절차로 `features/<이름>/`(또는 `lib/`)에 추가한다.

> 각 모듈의 "지금 표준"은 추가하는 시점에 다시 조사한다. 여기 적힌 라이브러리는 *2026-12 기준의 출발점*이지 정답이 아니다.
> 참고 구현은 이전 프로젝트 `raychoidev/kickdev`(private)에 있다. **복사하지 말고 읽고 이 템플릿의 구조(features 슬라이스, action 래퍼, DB 제약, 린트 규칙)에 맞게 다시 쓴다.**
> (kickdev는 `lib/actions` · `lib/data` · `components`로 나뉜 구조이고, 액션이 `throw new Error`로 실패를 알린다.)

각 모듈 공통 체크: ① DB 제약과 RLS ② `pnpm db:generate` ③ zod 스키마 ④ 권한 확인 ⑤ 빈 상태 UI ⑥ 테스트 ⑦ 삭제 시 cascade ⑧ 신고/관리 필요 여부.

## 다국어 (i18n)

- **언제**: 둘 이상의 언어 사용자를 대상으로 할 때. 한국어 단일 서비스면 넣지 않는다 — 문자열은 컴포넌트에 직접 둔다.
- **조사할 것**: Next 16 App Router에서의 현재 표준(2026-12 기준 `next-intl` 4 사용 예). 라우팅 방식 두 가지 — URL 접두사(`/ko/...`, SEO 유리, `app/[locale]` 재구성 필요) vs 쿠키/헤더 기반(구조 변경 없음).
- **구조**: 메시지 JSON은 기본 언어를 타입의 단일 출처로(키 자동완성·누락 검출). `proxy.ts`에서 세션 갱신 후 intl 응답에 쿠키를 병합해야 한다(kickdev `middleware.ts` 참고).
- **함정**: Server Action의 에러 메시지도 번역 대상이다. 지금의 한국어 하드코딩 문구(`ActionError`, zod 메시지, 컴포넌트 라벨)를 추출해야 하므로, 도입 시점이 늦을수록 비용이 커진다 — **다국어 가능성이 있으면 처음부터 켠다.**
- **참고**: kickdev `lib/i18n/*`, `middleware.ts`, `global.ts`, `app/[locale]/layout.tsx`.

## 이미지 업로드

- **언제**: 아바타·글 첨부 이미지.
- **조사할 것**: Supabase Storage + 서명된 업로드 URL(클라이언트가 직접 업로드, 서버는 URL만 발급) vs 서버 경유. 공개/비공개 버킷, 용량·MIME 제한, 이미지 리사이즈 시점.
- **구조**: `features/media/`(업로드 액션: 인증 확인 → 경로 규칙 `{userId}/{uuid}.ext` → 서명 URL 발급). Storage는 `lib/supabase/server.ts` 클라이언트로 접근(DB 쿼리가 아닌 Auth·Storage 전용). 버킷 정책은 마이그레이션 SQL로 코드에 남긴다.
- **함정**: 저장하는 URL을 신뢰하지 말고 `https`·허용 호스트만 허용(`next.config.ts`의 `images.remotePatterns`와 일치). 삭제 시 스토리지 파일 정리.
- **참고**: kickdev `lib/storage.ts`, `lib/image-resize.ts`.

## 팔로우 / 팔로잉 피드

- 테이블 `follows(follower_id, following_id)` 복합 PK + `check (follower_id <> following_id)`. 카운트는 집계 서브쿼리, 피드는 `author_id in (select following_id ...)`.
- 참고: kickdev `lib/actions/follows.ts`, `lib/data/users.ts`.

## DM (실시간 메시지)

- **언제**: 사용자 간 1:1 대화가 핵심 기능일 때. 규모가 크므로 정말 필요할 때만.
- **조사할 것**: 실시간 전달 방식(Supabase Realtime Broadcast/Postgres Changes). Realtime은 브라우저의 anon 클라이언트가 직접 구독하므로 **해당 테이블에 한해 RLS 정책이 필요**하다 — "RLS 켜고 정책 없음" 기본 모델의 유일한 예외가 된다. 정책은 마이그레이션 SQL로 남기고 테스트한다.
- **구조**: `conversations` · `conversation_participants`(복합 PK, `last_read_at`) · `messages`. 1:1 중복 방지 키(`dm_key`). 읽지 않은 수는 `last_read_at` 기준 집계.
- **참고**: kickdev `db/schema.ts`(conversations…), `lib/actions/messages.ts`, `lib/data/messages.ts`, `lib/realtime/use-conversation-channel.ts`, `components/messages/`.

## AI 검색 / AI 기능

- **조사할 것**: 모델·SDK는 그때의 최신(Anthropic/Google 등). 비용·남용 방지가 핵심 — 사용자별 rate limit(고정 윈도우 카운터 테이블 또는 전용 서비스), 키가 없을 때 정직하게 "사용 불가" 표시(가짜 폴백 금지).
- **참고**: kickdev `lib/search/*`, `lib/actions/search.ts`, `lib/data/ai-usage.ts`.

## 알림

- kickdev에는 stub만 있다. 새로 설계한다: `notifications(recipient_id, type, payload, read_at)` + 이벤트 발생 지점(댓글 생성 등)에서 insert. 읽지 않은 수 배지. 실시간이 필요하면 DM과 같은 RLS 예외 논의가 필요하다.

## 법적 페이지 (약관 · 개인정보)

- 정적 페이지 + 문서 버전/시행일 표기. 문구는 서비스 성격에 맞게 전문가 검토를 받는다(템플릿이 제공하지 않는다).
- 참고: kickdev `lib/legal/content.ts`, `components/legal/`.

## 검색

- 규모가 작으면 Postgres `ILIKE` + 인덱스로 시작. 한국어 전문 검색이 필요해지면 `pg_trgm` 또는 외부 검색 서비스를 조사한다.

## 분석 · 모니터링

- 배포 플랫폼(Vercel) Analytics는 한 줄로 켠다. 에러 추적(Sentry 등)은 사용자가 생긴 뒤 도입한다.
