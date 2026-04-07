import Link from "next/link";

interface QuickAction {
  label: string;
  description: string;
  href: string;
}

const quickActions: QuickAction[] = [
  {
    label: "퇴직소득세 계산",
    description: "퇴직금 예상 세금을 미리 확인하세요",
    href: "/tax/retirement",
  },
  {
    label: "연금저축 세액공제",
    description: "연말정산 환급 금액을 계산하세요",
    href: "/tax/pension",
  },
  {
    label: "해외주식 양도세",
    description: "올해 예상 양도소득세를 확인하세요",
    href: "/tax/overseas",
  },
];

export default function QuickActionList() {
  return (
    <div className="space-y-2">
      <h2 className="text-sm font-semibold text-foreground">빠른 계산</h2>
      <div className="space-y-2">
        {quickActions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 hover:bg-muted/50 transition-colors"
          >
            <div>
              <p className="text-sm font-medium">{action.label}</p>
              <p className="text-xs text-muted-foreground">
                {action.description}
              </p>
            </div>
            <svg
              className="h-4 w-4 text-muted-foreground"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </Link>
        ))}
      </div>
    </div>
  );
}
