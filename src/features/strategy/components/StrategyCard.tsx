import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { formatKRW } from "@/lib/utils/format";
import type { TaxStrategy } from "@/types/common";

const difficultyLabels: Record<TaxStrategy["difficulty"], string> = {
  easy: "쉬움",
  medium: "보통",
  hard: "어려움",
};

const difficultyVariants: Record<
  TaxStrategy["difficulty"],
  "success" | "warning" | "destructive"
> = {
  easy: "success",
  medium: "warning",
  hard: "destructive",
};

export default function StrategyCard({ strategy }: { strategy: TaxStrategy }) {
  return (
    <Card hover>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-card-foreground">
              {strategy.title}
            </h3>
            <Badge variant={difficultyVariants[strategy.difficulty]}>
              {difficultyLabels[strategy.difficulty]}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {strategy.description}
          </p>
        </div>
        <div className="text-right shrink-0 ml-4">
          <p className="text-xs text-muted-foreground">예상 절세</p>
          <p className="text-lg font-bold text-success">
            {formatKRW(strategy.estimatedSaving, true)}
          </p>
        </div>
      </div>
      {strategy.steps.length > 0 && (
        <div className="mt-3 space-y-1">
          {strategy.steps.map((step, i) => (
            <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-bold">
                {i + 1}
              </span>
              <span>{step}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
