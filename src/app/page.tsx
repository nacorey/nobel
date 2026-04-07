import { AssetSummaryCard, QuickActionList } from "@/features/dashboard";
import ScoreGauge from "@/components/ui/ScoreGauge";
import Card from "@/components/ui/Card";

export default function HomePage() {
  return (
    <div className="space-y-6 px-4 pt-6">
      {/* 로고 영역 */}
      <div>
        <h1 className="text-xl font-bold text-foreground">
          나의 노벨 재단
        </h1>
        <p className="text-sm text-muted-foreground">
          당신의 자산이 노벨상 재단처럼 영원히 불어나다
        </p>
      </div>

      {/* 총 자산 카드 */}
      <AssetSummaryCard
        totalBalance={157_320_000}
        totalReturn={12_450_000}
        totalReturnRate={8.6}
      />

      {/* 절세 스코어 + 예상 절세액 */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="flex flex-col items-center py-4">
          <p className="text-xs text-muted-foreground mb-2">절세 스코어</p>
          <ScoreGauge score={68} size="sm" />
        </Card>
        <Card className="flex flex-col justify-center">
          <p className="text-xs text-muted-foreground">예상 절세 가능액</p>
          <p className="mt-1 text-2xl font-bold text-success">127만원</p>
          <p className="text-xs text-muted-foreground">올해 추가 절세 여력</p>
        </Card>
      </div>

      {/* 이번 달 할 일 */}
      <Card>
        <h2 className="text-sm font-semibold text-foreground mb-3">
          이번 달 할 일
        </h2>
        <div className="space-y-2">
          {[
            { label: "연금저축 납입 확인", done: true },
            { label: "ISA 만기일 확인 (D-45)", done: false },
            { label: "해외주식 손익 정리", done: false },
          ].map((todo, i) => (
            <div key={i} className="flex items-center gap-3 text-sm">
              <div
                className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                  todo.done
                    ? "border-success bg-success"
                    : "border-border"
                }`}
              >
                {todo.done && (
                  <svg className="h-2.5 w-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <span className={todo.done ? "text-muted-foreground line-through" : "text-foreground"}>
                {todo.label}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* 빠른 계산 */}
      <QuickActionList />
    </div>
  );
}
