"use client";

import { useState, useMemo } from "react";
import SliderInput from "@/components/ui/SliderInput";
import Banner from "@/components/ui/Banner";
import LegalDisclaimer from "@/components/ui/LegalDisclaimer";
import { calcISATax } from "@/lib/tax-engine";

function fmtMan(v: number): string {
  const r = Math.round(v);
  if (r >= 10_000) {
    const eok = Math.floor(r / 10_000);
    const man = r % 10_000;
    return man > 0 ? `${eok}억 ${man.toLocaleString("ko-KR")}만원` : `${eok}억원`;
  }
  return `${r.toLocaleString("ko-KR")}만원`;
}

export default function IsaCalculator() {
  const [profit, setProfit] = useState(1000);
  const [loss, setLoss] = useState(200);
  const [isLowIncome, setIsLowIncome] = useState(false);

  const result = useMemo(
    () => calcISATax(profit, loss, isLowIncome ? "lowincome" : "general"),
    [profit, loss, isLowIncome]
  );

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

      {result.savedTax > 0 && (
        <Banner variant="success">
          ISA로 <strong>{fmtMan(result.savedTax)}</strong> 절세할 수 있습니다
          (일반과세 대비)
        </Banner>
      )}

      <div className="grid grid-cols-2 gap-3">
        <ResultBox label="손익통산 순수익" value={fmtMan(result.netProfit)} />
        <ResultBox label="비과세 한도" value={fmtMan(result.taxFreeLimit)} />
        <ResultBox label="ISA 세금 (9.9%)" value={fmtMan(result.tax)} />
        <ResultBox label="절세액" value={fmtMan(result.savedTax)} />
      </div>

      <LegalDisclaimer />
    </div>
  );
}

function ResultBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-muted/50 px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-lg font-bold tabular-nums">{value}</p>
    </div>
  );
}
