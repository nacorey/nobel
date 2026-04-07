import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import BottomNav from "@/components/layout/BottomNav";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: {
    default: "나의 노벨 재단 | My Nobel",
    template: "%s | 나의 노벨 재단",
  },
  description:
    "AI 기반 세금 최적화와 계좌 통합 관리로 개인 투자자의 실질 수익률을 극대화합니다.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFBFC" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1121" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <div className="mx-auto min-h-screen max-w-lg pb-20">
          {children}
        </div>
        <BottomNav />
      </body>
    </html>
  );
}
