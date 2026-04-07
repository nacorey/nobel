import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import { StrategyCard } from "@/features/strategy";
import type { TaxStrategy } from "@/types/common";

export const metadata: Metadata = { title: "절세 전략" };

const mockStrategies: TaxStrategy[] = [
  {
    id: "1",
    title: "연금저축 추가 납입",
    description:
      "올해 연금저축 납입 한도까지 추가 납입하면 연말정산 시 환급을 받을 수 있습니다.",
    estimatedSaving: 990_000,
    difficulty: "easy",
    steps: [
      "현재 납입액 확인",
      "한도(600만원)까지 잔여분 계산",
      "12월 말까지 추가 납입",
    ],
  },
  {
    id: "2",
    title: "해외주식 손익통산 활용",
    description:
      "올해 실현한 해외주식 손실을 이익과 상계하여 양도소득세를 줄일 수 있습니다.",
    estimatedSaving: 550_000,
    difficulty: "medium",
    steps: [
      "올해 실현 손익 합산",
      "손실 종목 연내 매도 검토",
      "250만원 기본공제 반영 후 세금 재산출",
    ],
  },
  {
    id: "3",
    title: "ISA 만기 후 연금저축 전환",
    description:
      "ISA 만기 자금을 연금저축으로 이체하면 추가 세액공제 혜택을 받을 수 있습니다.",
    estimatedSaving: 495_000,
    difficulty: "medium",
    steps: [
      "ISA 만기일 확인",
      "만기 후 60일 내 연금저축 전환 신청",
      "전환 금액의 10%(최대 300만원) 추가 세액공제",
    ],
  },
];

export default function StrategyPage() {
  return (
    <>
      <Header title="절세 전략" />
      <div className="space-y-4 px-4 pt-4">
        <p className="text-sm text-muted-foreground">
          AI가 분석한 맞춤 절세 전략입니다 (Phase 2에서 개인화 적용 예정)
        </p>
        {mockStrategies.map((strategy) => (
          <StrategyCard key={strategy.id} strategy={strategy} />
        ))}
      </div>
    </>
  );
}
