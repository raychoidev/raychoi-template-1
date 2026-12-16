/** Server Action의 반환 형태. 순수 타입 모듈이라 클라이언트에서도 import 할 수 있다. */
export type ActionResult<T = void> =
  { ok: true; data: T } | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> }
