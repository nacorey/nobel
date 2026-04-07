import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Badge from "@/components/ui/Badge";

export const metadata: Metadata = { title: "세금 계산기" };

interface CalcGridItem {
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
  badges: { label: string; variant: "default" | "success" | "accent" }[];
  colSpan?: boolean;
}

const calculators: CalcGridItem[] = [
  {
    title: "연금저축 · IRP",
    description: "세액공제 계산",
    href: "/tax/pension",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    badges: [
      { label: "연금저축", variant: "default" },
      { label: "IRP", variant: "default" },
    ],
  },
  {
    title: "ISA",
    description: "손익통산 · 비과세",
    href: "/tax/isa",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
      </svg>
    ),
    badges: [{ label: "ISA", variant: "success" }],
  },
  {
    title: "해외주식",
    description: "양도소득세",
    href: "/tax/overseas",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
      </svg>
    ),
    badges: [{ label: "해외주식", variant: "accent" }],
  },
  {
    title: "퇴직소득세",
    description: "6단계 세금 계산",
    href: "/tax/retirement",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0M12 12.75h.008v.008H12v-.008z" />
      </svg>
    ),
    badges: [{ label: "IRP", variant: "default" }],
  },
  {
    title: "금융소득종합과세",
    description: "2,000만원 초과 판별",
    href: "/tax/financial-income",
    colSpan: true,
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
      </svg>
    ),
    badges: [{ label: "이자", variant: "default" }, { label: "배당", variant: "default" }],
  },
];

export default function TaxHubPage() {
  return (
    <>
      <Header title="세금 계산기" />
      <div className="space-y-4 px-4 pt-4">
        <p className="text-sm text-muted-foreground">
          계좌 유형별 세금을 계산하고 절세 방법을 확인하세요
        </p>

        {/* 계산기 2열 그리드 */}
        <div className="grid grid-cols-2 gap-3">
          {calculators.map((calc) => (
            <Link
              key={calc.href}
              href={calc.href}
              className={`group rounded-2xl border border-border bg-card p-4 transition-all hover:shadow-md hover:border-primary/30 active:scale-[0.98] ${
                calc.colSpan ? "col-span-2" : ""
              }`}
            >
              <div className={calc.colSpan ? "flex items-center gap-4" : ""}>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  {calc.icon}
                </div>
                <div className={calc.colSpan ? "flex-1" : "mt-3"}>
                  <h3 className="font-semibold text-card-foreground text-sm">
                    {calc.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {calc.description}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {calc.badges.map((b) => (
                      <Badge key={b.label} variant={b.variant} className="text-[10px] px-1.5 py-0">
                        {b.label}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* 절세 스코어 CTA 배너 */}
        <Link
          href="/strategy"
          className="flex items-center gap-4 rounded-2xl bg-gradient-to-r from-nobel-navy to-nobel-blue p-5 transition-all hover:opacity-95 active:scale-[0.99]"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15">
            <svg className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-white">
              내 절세 효율 점검하기
            </h3>
            <p className="mt-0.5 text-sm text-white/70">
              절세 스코어로 개선 포인트를 확인하세요
            </p>
          </div>
          <svg className="h-5 w-5 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </>
  );
}
