import Card from "@/components/ui/Card";
import ScoreGauge from "@/components/ui/ScoreGauge";
import { formatKRW, formatPercent } from "@/lib/utils/format";
import {
  HomeHeader,
  TaxScoreCard,
  AccountCarousel,
  TaxCalendar,
  TodoCard,
  QuickActionList,
} from "@/features/dashboard";
import {
  MOCK_ACCOUNTS,
  MOCK_TAX_SCORE,
  MOCK_TAX_EVENTS,
  MOCK_TODOS,
} from "@/lib/mock-data";

const TOTAL_BALANCE = MOCK_ACCOUNTS.reduce((s, a) => s + a.balance, 0);
const TOTAL_PRINCIPAL = MOCK_ACCOUNTS.reduce((s, a) => s + a.principal, 0);
const TOTAL_RETURN = TOTAL_BALANCE - TOTAL_PRINCIPAL;
const TOTAL_RETURN_RATE =
  TOTAL_PRINCIPAL > 0 ? (TOTAL_RETURN / TOTAL_PRINCIPAL) * 100 : 0;

export default function HomePage() {
  return (
    <>
      <HomeHeader />
      <div className="space-y-6 px-4 pt-4">
        {/* 히어로: 절세 가능액 + 절세 스코어 */}
        <Card className="p-5">
          <div className="grid grid-cols-5 gap-4 items-center">
            <div className="col-span-3">
              <p className="text-sm text-muted-foreground">올해 절세 가능액</p>
              <p className="mt-1 text-4xl font-bold text-success">127만원</p>
              <p className="mt-2 text-xs text-muted-foreground">
                총 자산 {formatKRW(TOTAL_BALANCE, true)} · 수익률{" "}
                <span className={TOTAL_RETURN >= 0 ? "text-success" : "text-destructive"}>
                  {TOTAL_RETURN >= 0 ? "+" : ""}
                  {formatPercent(TOTAL_RETURN_RATE)}
                </span>
              </p>
            </div>
            <div className="col-span-2 flex justify-center">
              <ScoreGauge score={MOCK_TAX_SCORE.total} size="sm" />
            </div>
          </div>
        </Card>

        {/* 이번 달 할 일 */}
        <TodoCard items={MOCK_TODOS} />

        {/* 계좌별 요약 */}
        <AccountCarousel accounts={MOCK_ACCOUNTS} />

        {/* 세금 캘린더 */}
        <TaxCalendar events={MOCK_TAX_EVENTS} />

        {/* 절세 스코어 세부 */}
        <TaxScoreCard score={MOCK_TAX_SCORE} />

        {/* 빠른 계산 */}
        <QuickActionList />
      </div>
    </>
  );
}
