/** E2E 시나리오의 고정 사용자. 가짜 인증 서버(mock-auth-server)와 DB 시드(global-setup)가 같은 값을 쓴다. */
export const PASSWORD = "password123"

export const USERS = {
  alice: { id: "00000000-0000-4000-8000-00000000000a", email: "alice@example.com", role: "user" },
  bob: { id: "00000000-0000-4000-8000-00000000000b", email: "bob@example.com", role: "user" },
  admin: { id: "00000000-0000-4000-8000-0000000000ad", email: "admin@example.com", role: "admin" },
}
