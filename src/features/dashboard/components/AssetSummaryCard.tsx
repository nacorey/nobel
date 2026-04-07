import Card from "@/components/ui/Card";
import { formatKRW, formatPercent } from "@/lib/utils/format";

interface AssetSummaryCardProps {
  totalBalance: number;
  totalReturn: number;
  totalReturnRate: number;
}

export default function AssetSummaryCard({
  totalBalance,
  totalReturn,
  totalReturnRate,
}: AssetSummaryCardProps) {
  const isPositive = totalReturn >= 0;

  return (
    <Card className="bg-gradient-to-br from-nobel-navy to-nobel-blue text-white border-0">
      <p className="text-sm text-white/70">총 자산</p>
      <p className="mt-1 text-3xl font-bold tracking-tight">
        {formatKRW(totalBalance, true)}
      </p>
      <div className="mt-3 flex items-center gap-2">
        <span
          className={`text-sm font-medium ${
            isPositive ? "text-emerald-300" : "text-red-300"
          }`}
        >
          {isPositive ? "+" : ""}
          {formatKRW(totalReturn, true)}
        </span>
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
            isPositive
              ? "bg-emerald-400/20 text-emerald-300"
              : "bg-red-400/20 text-red-300"
          }`}
        >
          {isPositive ? "+" : ""}
          {formatPercent(totalReturnRate)}
        </span>
      </div>
    </Card>
  );
}
