/**
 * 가짜 Supabase Auth 서버 (E2E 전용).
 *
 * 실제 Supabase를 쓰지 않고도 "우리 앱의 로그인 흐름(쿠키, 세션 갱신, 보호 경로, 로그아웃)"을 브라우저로 검증하기 위한 최소 구현이다.
 * 이메일 발송·OAuth·토큰 서명 같은 Supabase 자체의 동작은 검증하지 않는다 → 실제 프로젝트에서의 수동 확인이 여전히 필요하다.
 * (HS256 토큰을 내보내면 getClaims()가 /auth/v1/user로 검증을 위임하므로 서명 검증은 이 서버가 대신한다.)
 */
import http from "node:http"
import { PASSWORD, USERS } from "./users.mjs"

const PORT = Number(process.env.MOCK_AUTH_PORT ?? 54321)
const users = Object.values(USERS)
const b64 = (value) => Buffer.from(JSON.stringify(value)).toString("base64url")
const now = () => Math.floor(Date.now() / 1000)

const toToken = (user) =>
  [
    b64({ alg: "HS256", typ: "JWT" }),
    b64({
      sub: user.id,
      email: user.email,
      role: "authenticated",
      aud: "authenticated",
      session_id: user.id,
      iat: now(),
      exp: now() + 3600,
    }),
    "mock-signature",
  ].join(".")

const toUser = (user) => ({
  id: user.id,
  aud: "authenticated",
  role: "authenticated",
  email: user.email,
  app_metadata: {},
  user_metadata: {},
  created_at: new Date().toISOString(),
})

http
  .createServer(async (req, res) => {
    let raw = ""
    for await (const chunk of req) raw += chunk
    const { pathname } = new URL(req.url, "http://localhost")
    const body = raw ? JSON.parse(raw) : {}
    const send = (status, payload) => {
      res.writeHead(status, { "content-type": "application/json" })
      res.end(payload === undefined ? "" : JSON.stringify(payload))
    }

    if (pathname === "/auth/v1/token") {
      const user = users.find((u) => u.email === body.email)
      if (!user || body.password !== PASSWORD) {
        return send(400, {
          code: "invalid_credentials",
          error_code: "invalid_credentials",
          msg: "Invalid login credentials",
        })
      }
      return send(200, {
        access_token: toToken(user),
        token_type: "bearer",
        expires_in: 3600,
        expires_at: now() + 3600,
        refresh_token: `refresh-${user.id}`,
        user: toUser(user),
      })
    }

    if (pathname === "/auth/v1/user") {
      const token = (req.headers.authorization ?? "").replace("Bearer ", "")
      try {
        const claims = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString())
        const user = users.find((u) => u.id === claims.sub)
        return user ? send(200, toUser(user)) : send(401, { msg: "unknown user" })
      } catch {
        return send(401, { msg: "invalid token" })
      }
    }

    if (pathname === "/auth/v1/logout") return send(204)
    // 이메일 인증이 켜진 프로젝트처럼 세션 없이 사용자만 돌려준다.
    if (pathname === "/auth/v1/signup")
      return send(200, {
        id: "00000000-0000-4000-8000-0000000000ff",
        aud: "authenticated",
        email: body.email,
        identities: [],
      })
    if (pathname === "/auth/v1/recover") return send(200, {})
    send(404, { msg: `mock-auth-server: ${pathname} is not implemented` })
  })
  .listen(PORT, () => console.log(`mock auth server listening on ${PORT}`))
