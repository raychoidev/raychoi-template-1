import type { NextConfig } from "next"

/**
 * 기본 보안 헤더. CSP는 서비스의 외부 리소스(분석, 폰트, 이미지 호스트)가 정해진 뒤 nonce 방식으로 추가한다.
 * (Next 문서: Content Security Policy)
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }]
  },
  experimental: {
    serverActions: {
      // localhost는 항상 허용. 프리뷰/코드스페이스 등 추가 오리진은 환경변수로 주입한다.
      allowedOrigins: [
        "localhost:3000",
        ...(process.env.ADDITIONAL_ALLOWED_ORIGINS?.split(",")
          .map((o) => o.trim())
          .filter(Boolean) ?? []),
      ],
    },
  },
}

export default nextConfig
