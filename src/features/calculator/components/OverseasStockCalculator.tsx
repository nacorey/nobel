"use client";

import { useState, useMemo } from "react";
import SliderInput from "@/components/ui/SliderInput";
import Banner from "@/components/ui/Banner";
import LegalDisclaimer from "@/components/ui/LegalDisclaimer";
import ResultBox from "@/components/ui/ResultBox";
import Accordion from "@/components/ui/Accordion";
import { fmtMan } from "@/lib/utils/format";
import { calcOverseasStockTax } from "@/lib/tax-engine";
import { useDebounce } from "@/lib/hooks/useDebounce";

const ACCORDION_ITEMS = [
  {
    title: "양도소득세란?",
    content:
      "주식을 팔아서 생긴 이익(양도차익)에 부과되는 세금입니다. 해외주식은 연간 순이익 250만원까지 비과세이며, 초과분에 22%(양도소득세 20% + 지방소득세 2%)가 부과됩니다.",
  },
  {
    title: "손익통산과 기본공제 250만원",
    content:
      "같은 해에 발생한 해외주식 양도차익과 양도차손을 합산(손익통산)한 뒤, 순이익에서 250만원을 공제합니다. 손실 종목이 있다면 연내에 매도하여 이익과 상계하는 것이 절세 전략입니다.",
  },
];

export default function OverseasStockCalculator() {
  const [gains, setGains] = useState(1500);
  const [losses, setLosses] = useState(300);

  const dGains = useDebounce(gains);
  const dLosses = useDebounce(losses);

  const result = useMemo(
    () => calcOverseasStockTax(dGains, dLosses, 0),
    [dGains, dLosses]
  );

  return (
    <div className="space-y-6">
      <div className="space-y-5 rounded-2xl border border-border bg-card p-5">
        <SliderInput
          label="총 양도차익"
          value={gains}
          onChange={setGains}
          min={0}
          max={50000}
          step={100}
          unit="만원"
          tooltip="해외주식 매도로 발생한 총 이익"
        />
        <SliderInput
          label="총 양도차손"
          value={losses}
          onChange={setLosses}
          min={0}
          max={20000}
          step={100}
          unit="만원"
          tooltip="해외주식 매도로 발생한 총 손실"
        />
      </div>

      {result.tax === 0 ? (
        <Banner variant="success">
          기본공제(250만원) 이내로 납부할 세금이 없습니다.
        </Banner>
      ) : (
        <Banner variant="warning">
          올해 예상 납부액 <strong>{fmtMan(result.tax)}</strong> — 매년 5월 신고
          필수. 손실 종목이 있다면 연내 매도로 절세 가능합니다.
        </Banner>
      )}

      <div className="grid grid-cols-2 gap-3">
        <ResultBox label="손익통산 순이익" value={fmtMan(result.netGain)} />
        <ResultBox label="기본공제" value={fmtMan(result.basicDeduction)} />
        <ResultBox label="과세표준" value={fmtMan(result.taxBase)} />
        <ResultBox label="총 납부세액 (22%)" value={fmtMan(result.tax)} highlight />
        <ResultBox label="실효세율" value={`${result.effectiveRate.toFixed(1)}%`} />
      </div>

      <Accordion items={ACCORDION_ITEMS} />

      <LegalDisclaimer />
    </div>
  );
}
