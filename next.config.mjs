import bundleAnalyzer from "@next/bundle-analyzer";

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  // gzip → 더 작은 전송 크기
  compress: true,

  // 빌드 시 ESLint 경고를 에러로 취급하지 않음 (CI 안정성)
  eslint: { ignoreDuringBuilds: false },

  // 이미지 최적화 (향후 이미지 추가 시 자동 WebP/AVIF 변환)
  images: {
    formats: ["image/avif", "image/webp"],
  },

  // HTTP 헤더 — 정적 자산 장기 캐시
  async headers() {
    return [
      {
        source: "/fonts/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },

  // 실험적 최적화
  experimental: {
    optimizePackageImports: ["@/features/calculator", "@/components/ui"],
  },
};

export default withBundleAnalyzer(nextConfig);
