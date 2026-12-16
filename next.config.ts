import type { NextConfig } from "next"

const nextConfig: NextConfig = {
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
