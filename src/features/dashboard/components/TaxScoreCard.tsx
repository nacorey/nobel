import Card from "@/components/ui/Card";
import ScoreGauge from "@/components/ui/ScoreGauge";
import { cn } from "@/lib/utils/format";
import type { TaxSavingsScore } from "@/types/common";

interface TaxScoreCardProps {
  score: TaxSavingsScore;
}

function getBarColor(score: number, max: number): string {
  const pct = (score / max) * 100;
  if (pct >= 71) return "bg-success";
  if (pct >= 41) return "bg-warning";
  return "bg-destructive";
}

export default function TaxScoreCard({ score }: TaxScoreCardProps) {
  return (
    <Card>
      <div className="flex items-center gap-4 mb-5">
        <ScoreGauge score={score.total} size="md" />
        <div className="flex-1">
          <p className="text-sm font-semibold text-foreground">절세 스코어</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            항목별 절세 현황을 확인하세요
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {score.breakdown.map((item) => {
          const pct = Math.round((item.score / item.maxScore) * 100);
          return (
            <div key={item.category}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-foreground">
                  {item.label}
                </span>
                <span className="text-xs text-muted-foreground">
                  {item.score}/{item.maxScore}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-500",
                    getBarColor(item.score, item.maxScore)
                  )}
                  style={{ width: `${pct}%` }}
                />
              </div>
              {item.suggestion && (
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {item.suggestion}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
