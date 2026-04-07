"use client";

import { useState, useMemo } from "react";
import SliderInput from "@/components/ui/SliderInput";
import Banner from "@/components/ui/Banner";
import Accordion from "@/components/ui/Accordion";
import LegalDisclaimer from "@/components/ui/LegalDisclaimer";
import { calcRetirementTax } from "@/lib/tax-engine";

function fmtMan(v: number): string {
  const r = Math.round(v);
  if (r >= 10_000) {
    const eok = Math.floor(r / 10_000);
    const man = r % 10_000;
    return man > 0 ? `${eok}억 ${man.toLocaleString("ko-KR")}만원` : `${eok}억원`;
  }
  return `${r.toLocaleString("ko-KR")}만원`;
}

export default function RetirementCalculator() {
  const [pay, setPay] = useState(10000);
  const [years, setYears] = useState(10);

  const result = useMemo(
    () => calcRetirementTax(pay, years),
    [pay, years]
  );

  const irpLong = result.retirementTax * 0.4;

  return (
    <div className="space-y-6">
      <div className="space-y-5 rounded-2xl border border-border bg-card p-5">
        <SliderInput
          label="퇴직급여액"
          value={pay}
          onChange={setPay}
          min={1000}
          max={100000}
          step={500}
          unit="만원"
          tooltip="퇴직 시 수령하는 총 퇴직급여 금액"
        />
        <SliderInput
          label="근속연수"
          value={years}
          onChange={setYears}
          min={1}
          max={40}
          step={1}
          unit="년"
          tooltip="동일 사업장에서 근무한 총 기간"
        />
      </div>

      {irpLong > 0 && (
        <Banner variant="accent">
          IRP 연금으로 받으면 최대 <strong>{fmtMan(irpLong)}</strong>을 더 아낄 수 있습니다
        </Banner>
      )}

      <div className="grid grid-cols-2 gap-3">
        <ResultCard label="퇴직소득세" value={fmtMan(result.retirementTax)} highlight />
        <ResultCard label="실효세율" value={`${result.effectiveRate.toFixed(1)}%`} />
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-foreground">계산 과정</h3>
        <div className="space-y-2">
          {[
            { step: 1, label: "근속연수공제", amount: result.deduct1 },
            { step: 2, label: "환산급여", amount: result.envSalary },
            { step: 3, label: "환산급여공제", amount: result.deduct2 },
            { step: 4, label: "과세표준", amount: result.taxBase },
            { step: 5, label: "환산산출세액", amount: result.incomeTax },
            { step: 6, label: "최종 퇴직소득세", amount: result.retirementTax },
          ].map((s) => (
            <div key={s.step} className="flex items-center justify-between rounded-xl bg-muted/50 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                  {s.step}
                </span>
                <span className="text-sm font-medium">{s.label}</span>
              </div>
              <span className="text-sm font-semibold tabular-nums">{fmtMan(s.amount)}</span>
            </div>
          ))}
        </div>
      </div>

      <Accordion
        items={[
          { title: "근속연수공제란?", content: "근속연수에 따라 퇴직소득금액에서 일정 금액을 공제해주는 제도입니다." },
          { title: "환산급여란?", content: "퇴직소득을 1년치로 환산한 금액입니다. (퇴직소득금액 - 근속연수공제) ÷ 근속연수 × 12로 계산합니다." },
          { title: "IRP 연금전환이란?", content: "퇴직금을 IRP 계좌로 이체한 뒤 연금으로 수령하면 퇴직소득세를 30~40% 감면받을 수 있습니다." },
        ]}
      />

      <LegalDisclaimer />
    </div>
  );
}

function ResultCard({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl px-4 py-3 ${highlight ? "bg-primary/10 border border-primary/20" : "bg-muted/50"}`}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`mt-0.5 text-lg font-bold tabular-nums ${highlight ? "text-primary" : "text-foreground"}`}>{value}</p>
    </div>
  );
}
