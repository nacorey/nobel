import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Card from "@/components/ui/Card";

export const metadata: Metadata = { title: "마이페이지" };

const menuItems = [
  { icon: "👤", label: "프로필 설정", description: "이름, 이메일, 연락처" },
  { icon: "🔔", label: "알림 설정", description: "푸시, 이메일 알림 ON/OFF" },
  { icon: "💳", label: "구독 관리", description: "현재 플랜: Free" },
  { icon: "📊", label: "데이터 내보내기", description: "세금 리포트 다운로드" },
  { icon: "🔒", label: "보안 설정", description: "비밀번호, 2단계 인증" },
  { icon: "❓", label: "고객센터", description: "FAQ, 문의하기" },
];

export default function MyPage() {
  return (
    <>
      <Header title="마이페이지" />
      <div className="space-y-4 px-4 pt-4">
        {/* 프로필 카드 */}
        <Card className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-xl">
            👤
          </div>
          <div>
            <p className="font-semibold">게스트 사용자</p>
            <p className="text-sm text-muted-foreground">
              로그인하여 모든 기능을 이용하세요
            </p>
          </div>
        </Card>

        {/* 메뉴 리스트 */}
        <div className="space-y-1">
          {menuItems.map((item, i) => (
            <button
              key={i}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left hover:bg-muted/50 transition-colors"
            >
              <span className="text-lg">{item.icon}</span>
              <div className="flex-1">
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-xs text-muted-foreground">
                  {item.description}
                </p>
              </div>
              <svg className="h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ))}
        </div>

        {/* 앱 정보 */}
        <div className="text-center py-4">
          <p className="text-xs text-muted-foreground">나의 노벨 재단 v0.1.0</p>
          <p className="text-xs text-muted-foreground">&copy; 2026 My Nobel Foundation</p>
        </div>
      </div>
    </>
  );
}
