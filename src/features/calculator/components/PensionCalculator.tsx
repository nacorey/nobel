"use client";

import { useState, useMemo } from "react";
import SliderInput from "@/components/ui/SliderInput";
import Banner from "@/components/ui/Banner";
import LegalDisclaimer from "@/components/ui/LegalDisclaimer";
import { calcPensionCredit } from "@/lib/tax-engine";

function fmtMan(v: number): string {
  const r = Math.round(v);
  if (r >= 10_000) {
    const eok = Math.floor(r / 10_000);
    const man = r % 10_000;
    return man > 0 ? `${eok}억 ${man.toLocaleString("ko-KR")}만원` : `${eok}억원`;
  }
  return `${r.toLocaleString("ko-KR")}만원`;
}

export default function PensionCalculator() {
  const [salary, setSalary] = useState(5000);
  const [pension, setPension] = useState(400);
  const [irp, setIrp] = useState(300);

  const result = useMemo(
    () => calcPensionCredit(salary, pension, irp),
    [salary, pension, irp]
  );

  return (
    <div className="space-y-6">
      <div className="space-y-5 rounded-2xl border border-border bg-card p-5">
        <SliderInput
          label="총급여"
          value={salary}
          onChange={setSalary}
          min={0}
          max={20000}
          step={100}
          unit="만원"
          tooltip="근로소득 총급여액 (비과세 제외)"
        />
        <SliderInput
          label="연금저축 연간 납입액"
          value={pension}
          onChange={setPension}
          min={0}
          max={600}
          step={10}
          unit="만원"
          tooltip="연금저축 계좌에 1년간 납입한 총 금액"
        />
        <SliderInput
          label="IRP 추가 납입액"
          value={irp}
          onChange={setIrp}
          min={0}
          max={900}
          step={10}
          unit="만원"
          tooltip="IRP 계좌에 추가로 납입한 금액 (연금저축 합산 900만원 한도)"
        />
      </div>

      <Banner variant="accent">
        연말정산 시 <strong>{fmtMan(result.creditAmount)}</strong>을 돌려받을 수
        있습니다 (공제율 {result.creditRate}%)
      </Banner>

      <div className="grid grid-cols-2 gap-3">
        <ResultBox label="세액공제 금액" value={fmtMan(result.creditAmount)} />
        <ResultBox label="적용 공제율" value={`${result.creditRate}%`} />
        <ResultBox label="합산 한도" value={fmtMan(result.maxContrib)} />
      </div>

      <div className="rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground space-y-1">
        <p>&#8226; 총급여 5,500만원 이하: 세액공제율 <strong>16.5%</strong></p>
        <p>&#8226; 총급여 5,500만원 초과: 세액공제율 <strong>13.2%</strong></p>
        <p>&#8226; 연금저축 한도: 연 <strong>600만원</strong> / IRP 합산: 연 <strong>900만원</strong></p>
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
