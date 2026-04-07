"use client";

import { useState, useMemo } from "react";
import SliderInput from "@/components/ui/SliderInput";
import Banner from "@/components/ui/Banner";
import LegalDisclaimer from "@/components/ui/LegalDisclaimer";
import ResultBox from "@/components/ui/ResultBox";
import Accordion from "@/components/ui/Accordion";
import { fmtMan } from "@/lib/utils/format";
import { calcISATax } from "@/lib/tax-engine";
import { useDebounce } from "@/lib/hooks/useDebounce";

const ACCORDION_ITEMS = [
  {
    title: "손익통산이란?",
    content:
      "같은 ISA 계좌 내에서 발생한 수익과 손실을 상계한 뒤, 순이익에만 과세하는 방식입니다. 일반 계좌에서는 이익 종목에 대해서만 과세되므로, ISA의 손익통산은 실질적인 절세 효과를 줍니다.",
  },
  {
    title: "9.9% 분리과세 vs 15.4% 일반과세",
    content:
      "ISA는 비과세 한도를 초과한 금액에 9.9%만 과세됩니다. 일반 계좌에서는 이자·배당에 15.4%가 원천징수되며, 손실 상계도 불가능합니다.",
  },
];

export default function IsaCalculator() {
  const [profit, setProfit] = useState(1000);
  const [loss, setLoss] = useState(200);
  const [isLowIncome, setIsLowIncome] = useState(false);

  const dProfit = useDebounce(profit);
  const dLoss = useDebounce(loss);

  const result = useMemo(
    () => calcISATax(dProfit, dLoss, isLowIncome ? "lowincome" : "general"),
    [dProfit, dLoss, isLowIncome]
  );

  const regularTax = dProfit * 0.154;

  return (
    <div className="space-y-6">
      <div className="space-y-5 rounded-2xl border border-border bg-card p-5">
        <SliderInput
          label="총 수익"
          value={profit}
          onChange={setProfit}
          min={0}
          max={10000}
          step={10}
          unit="만원"
        />
        <SliderInput
          label="총 손실"
          value={loss}
          onChange={setLoss}
          min={0}
          max={5000}
          step={10}
          unit="만원"
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={isLowIncome}
            onChange={(e) => setIsLowIncome(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-primary"
          />
          서민형 ISA (비과세 한도 400만원)
        </label>
      </div>

      {result.savedTax > 0 ? (
        <Banner variant="success">
          일반 계좌였다면 <strong>{fmtMan(regularTax)}</strong>을 냈을 텐데,
          ISA로 <strong>{fmtMan(result.savedTax)}</strong> 아꼈습니다.
        </Banner>
      ) : result.netProfit === 0 ? (
        <Banner variant="info">
          순수익이 없어 과세 대상이 아닙니다.
        </Banner>
      ) : (
        <Banner variant="accent">
          ISA 세금 <strong>{fmtMan(result.tax)}</strong> (9.9% 분리과세)
        </Banner>
      )}

      <div className="grid grid-cols-2 gap-3">
        <ResultBox label="손익통산 순수익" value={fmtMan(result.netProfit)} />
        <ResultBox label="비과세 한도" value={fmtMan(result.taxFreeLimit)} />
        <ResultBox label="ISA 세금 (9.9%)" value={fmtMan(result.tax)} highlight />
        <ResultBox label="절세액" value={fmtMan(result.savedTax)} />
      </div>

      <Accordion items={ACCORDION_ITEMS} />

      <LegalDisclaimer />
    </div>
  );
}
