/* 프로필 도메인 상수 (순수 모듈: 클라이언트 import 가능) */

/** 소문자·숫자·밑줄 3~20자. DB check 제약(profiles_handle_format)과 동일해야 한다. */
export const HANDLE_REGEX = /^[a-z0-9_]{3,20}$/
