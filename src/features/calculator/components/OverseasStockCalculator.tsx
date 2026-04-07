"use client";

import { useState, useMemo } from "react";
import SliderInput from "@/components/ui/SliderInput";
import Banner from "@/components/ui/Banner";
import LegalDisclaimer from "@/components/ui/LegalDisclaimer";
import { calcOverseasStockTax } from "@/lib/tax-engine";

function fmtMan(v: number): string {
  const r = Math.round(v);
  if (r >= 10_000) {
    const eok = Math.floor(r / 10_000);
    const man = r % 10_000;
    return man > 0 ? `${eok}억 ${man.toLocaleString("ko-KR")}만원` : `${eok}억원`;
  }
  return `${r.toLocaleString("ko-KR")}만원`;
}

export default function OverseasStockCalculator() {
  const [gains, setGains] = useState(1500);
  const [losses, setLosses] = useState(300);

  const result = useMemo(
    () => calcOverseasStockTax(gains, losses, 0),
    [gains, losses]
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
          기본공제(250만원) 이내로 납부할 세금이 없습니다
        </Banner>
      ) : (
        <Banner variant="warning">
          해외주식 양도소득세 <strong>{fmtMan(result.tax)}</strong>을
          신고·납부해야 합니다 (매년 5월)
        </Banner>
      )}

      <div className="grid grid-cols-2 gap-3">
        <ResultBox label="손익통산 순이익" value={fmtMan(result.netGain)} />
        <ResultBox label="기본공제" value={fmtMan(result.basicDeduction)} />
        <ResultBox label="과세표준" value={fmtMan(result.taxBase)} />
        <ResultBox label="총 납부세액 (22%)" value={fmtMan(result.tax)} highlight />
        <ResultBox label="실효세율" value={`${result.effectiveRate.toFixed(1)}%`} />
      </div>

      <div className="rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground space-y-1">
        <p>&#8226; 기본공제 250만원까지 비과세</p>
        <p>&#8226; 같은 해 발생한 해외주식 손실과 이익은 상계 가능</p>
        <p>&#8226; 매년 5월 1일~31일 양도소득세 확정신고 필요</p>
      </div>

      <LegalDisclaimer />
    </div>
  );
}

function ResultBox({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-xl px-4 py-3 ${
        highlight ? "bg-primary/10 border border-primary/20" : "bg-muted/50"
      }`}
    >
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={`mt-0.5 text-lg font-bold tabular-nums ${
          highlight ? "text-primary" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}
