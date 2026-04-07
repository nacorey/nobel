import { cn } from "@/lib/utils/format";

interface LegalDisclaimerProps {
  className?: string;
}

export default function LegalDisclaimer({ className }: LegalDisclaimerProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-warning/30 bg-warning/5 px-4 py-3 text-xs text-muted-foreground leading-relaxed",
        className
      )}
    >
      <p className="font-medium text-warning mb-1">
        &#9888;&#65039; 법적 고지
      </p>
      <p>
        본 서비스가 제공하는 세금 계산 결과는 참고용 정보이며, 법적 구속력이 없습니다.
        세법은 수시로 개정되며 개인의 상황에 따라 실제 세액이 달라질 수 있습니다.
        중요한 세금 결정 전에는 반드시 공인 세무사 또는 전문가와 상담하시기 바랍니다.
      </p>
    </div>
  );
}
