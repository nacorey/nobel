"use client";

import { useState, useMemo } from "react";
import SliderInput from "@/components/ui/SliderInput";
import Banner from "@/components/ui/Banner";
import LegalDisclaimer from "@/components/ui/LegalDisclaimer";
import ResultBox from "@/components/ui/ResultBox";
import Accordion from "@/components/ui/Accordion";
import { fmtMan, cn } from "@/lib/utils/format";
import { calcFinancialIncomeTax } from "@/lib/tax-engine";
import { useDebounce } from "@/lib/hooks/useDebounce";

const ACCORDION_ITEMS = [
  {
    title: "종합과세란?",
    content:
      "금융소득(이자+배당)이 연 2,000만원을 초과하면, 다른 소득(근로·사업 등)과 합산하여 6~45% 누진세율로 과세됩니다. 2,000만원 이하는 15.4% 원천징수로 납세가 종결됩니다.",
  },
  {
    title: "원천징수(15.4%)와 차이",
    content:
      "2,000만원까지는 15.4%로 원천징수 분리과세됩니다. 초과분은 근로소득 등과 합산되어 최대 45%까지 세율이 올라갈 수 있으므로, 2,000만원 기준 관리가 중요합니다.",
  },
];

function getGaugeColor(rate: number): string {
  if (rate < 50) return "bg-success";
  if (rate < 80) return "bg-warning";
  if (rate <= 100) return "bg-orange-500";
  return "bg-destructive";
}

function getGaugeLabel(rate: number): string {
  if (rate < 50) return "안전";
  if (rate < 80) return "주의";
  if (rate <= 100) return "경고";
  return "초과";
}

export default function FinancialIncomeCalculator() {
  const [interest, setInterest] = useState(800);
  const [dividend, setDividend] = useState(500);

  const dInterest = useDebounce(interest);
  const dDividend = useDebounce(dividend);

  const result = useMemo(
    () => calcFinancialIncomeTax(dInterest, dDividend),
    [dInterest, dDividend]
  );

  const gaugePercent = Math.min(result.usageRate, 100);

  return (
    <div className="space-y-6">
      <div className="space-y-5 rounded-2xl border border-border bg-card p-5">
        <SliderInput
          label="이자소득"
          value={interest}
          onChange={setInterest}
          min={0}
          max={5000}
          step={50}
          unit="만원"
          tooltip="예금·적금 이자, 채권 이자 등"
        />
        <SliderInput
          label="배당소득"
          value={dividend}
          onChange={setDividend}
          min={0}
          max={5000}
          step={50}
          unit="만원"
          tooltip="국내외 주식 배당금, 펀드 분배금 등"
        />
      </div>

      {/* 게이지 바 */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">
            금융소득 {fmtMan(result.totalIncome)} / {fmtMan(result.threshold)}
          </span>
          <span
            className={cn(
              "text-xs font-bold px-2 py-0.5 rounded-full",
              result.isOver
                ? "bg-destructive/10 text-destructive"
                : result.usageRate >= 80
                  ? "bg-warning/10 text-warning"
                  : "bg-success/10 text-success"
            )}
          >
            {getGaugeLabel(result.usageRate)}
          </span>
        </div>
        <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
          <div
            className={cn("h-full rounded-full transition-all duration-300", getGaugeColor(result.usageRate))}
            style={{ width: `${gaugePercent}%` }}
          />
        </div>
        <p className="text-xs text-muted-foreground mt-1.5">
          {result.isOver
            ? `기준 초과 ${fmtMan(result.totalIncome - result.threshold)}`
            : `잔여 여유분 ${fmtMan(result.remaining)}`}
        </p>
      </div>

      {result.isOver ? (
        <Banner variant="warning">
          금융소득 <strong>{fmtMan(result.totalIncome)}</strong> — 종합과세
          대상입니다. ISA·비과세 채권으로 분산을 검토하세요.
        </Banner>
      ) : (
        <Banner variant="success">
          2,000만원까지 <strong>{fmtMan(result.remaining)}</strong> 여유 — 안전
          구간입니다.
        </Banner>
      )}

      <div className="grid grid-cols-2 gap-3">
        <ResultBox label="금융소득 합계" value={fmtMan(result.totalIncome)} />
        <ResultBox
          label="종합과세 여부"
          value={result.isOver ? "대상" : "해당 없음"}
          highlight={result.isOver}
        />
        <ResultBox label="잔여 여유분" value={fmtMan(result.remaining)} />
        <ResultBox
          label="추가세 예상액"
          value={fmtMan(result.estimatedAdditionalTax)}
          highlight={result.estimatedAdditionalTax > 0}
        />
      </div>

      <Accordion items={ACCORDION_ITEMS} />

      <LegalDisclaimer />
    </div>
  );
}
