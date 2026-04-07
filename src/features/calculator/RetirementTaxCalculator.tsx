"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { calcRetirementTax } from "@/lib/tax-engine";

/* ================================================================
   Hooks
   ================================================================ */

function useDebounce<T>(value: T, ms: number): T {
  const [d, setD] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setD(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return d;
}

/* ================================================================
   Formatters (만원 단위)
   ================================================================ */

function fmtMan(v: number): string {
  if (v === 0) return "0원";
  const abs = Math.abs(v);
  const sign = v < 0 ? "-" : "";
  const r = Math.round(abs);
  if (r >= 10_000) {
    const eok = Math.floor(r / 10_000);
    const man = r % 10_000;
    return man > 0
      ? `${sign}${eok}억 ${man.toLocaleString("ko-KR")}만원`
      : `${sign}${eok}억원`;
  }
  return `${sign}${r.toLocaleString("ko-KR")}만원`;
}

function fmtManShort(v: number): string {
  const r = Math.round(v);
  if (r >= 10_000) {
    const eok = Math.floor(r / 10_000);
    const man = r % 10_000;
    return man > 0
      ? `${eok}억 ${man.toLocaleString("ko-KR")}만`
      : `${eok}억`;
  }
  return `${r.toLocaleString("ko-KR")}만`;
}

/* ================================================================
   Sub-components
   ================================================================ */

/** 용어 ? 툴팁 — 호버 시 설명 팝업 */
function InfoTip({ text }: { text: string }) {
  return (
    <span className="relative inline-flex group ml-1 align-middle">
      <span className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-full bg-muted text-muted-foreground text-[10px] font-bold cursor-help select-none transition-colors group-hover:bg-accent group-hover:text-white">
        ?
      </span>
      <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 rounded-xl bg-primary text-primary-foreground text-xs leading-relaxed p-3 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none z-50 text-left font-normal">
        {text}
        <span className="absolute top-full left-1/2 -translate-x-1/2 border-[6px] border-transparent border-t-primary" />
      </span>
    </span>
  );
}

/** 슬라이더 + 직접 입력 양방향 동기화 */
function DualInput({
  label,
  value,
  onChange,
  min,
  max,
  step,
  unit,
  tooltip,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  unit: string;
  tooltip?: string;
}) {
  const handleText = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value.replace(/[^0-9]/g, "");
      const num = raw === "" ? min : parseInt(raw, 10);
      onChange(Math.min(Math.max(num, min), max));
    },
    [onChange, min, max]
  );

  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;

  return (
    <div className="space-y-3">
      {/* 라벨 + 입력 필드 */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-foreground">
          {label}
          {tooltip && <InfoTip text={tooltip} />}
        </span>
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            inputMode="numeric"
            value={value.toLocaleString("ko-KR")}
            onChange={handleText}
            className="w-[7.5rem] rounded-lg border border-border bg-card px-3 py-1.5 text-right text-sm font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-all"
          />
          <span className="text-sm text-muted-foreground font-medium">
            {unit}
          </span>
        </div>
      </div>

      {/* 슬라이더 */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="slider-track w-full"
        style={{
          background: `linear-gradient(to right, var(--accent) 0%, var(--accent) ${pct}%, var(--muted) ${pct}%, var(--muted) 100%)`,
        }}
      />
      <div className="flex justify-between text-[11px] text-muted-foreground -mt-1">
        <span>
          {min.toLocaleString("ko-KR")}
          {unit}
        </span>
        <span>
          {max.toLocaleString("ko-KR")}
          {unit}
        </span>
      </div>
    </div>
  );
}

/* ================================================================
   Step definitions (6단계)
   ================================================================ */

const TOOLTIPS: Record<string, string> = {
  근속연수공제:
    "근속연수에 따라 퇴직소득금액에서 공제하는 금액입니다. 오래 근무할수록 공제 금액이 커져 세금 부담이 줄어듭니다.",
  환산급여:
    "퇴직소득을 연간 단위로 환산한 금액입니다. (퇴직소득금액 − 근속연수공제) ÷ 근속연수 × 12 로 계산합니다.",
  환산급여공제:
    "환산급여에서 추가로 공제되는 금액입니다. 환산급여가 낮을수록 공제율이 높아 세 부담이 줄어듭니다.",
  과세표준:
    "실제 세율이 적용되는 기준 금액입니다. 환산급여에서 환산급여공제를 차감한 금액이며, 이 금액에 소득세율(6~45%)이 적용됩니다.",
};

/* ================================================================
   Main Component
   ================================================================ */

export default function RetirementTaxCalculator() {
  /* ── state ──────────────────────────────────── */
  const [pay, setPay] = useState(10_000); // 만원
  const [years, setYears] = useState(10);
  const [stepsOpen, setStepsOpen] = useState(false);

  /* ── 500ms 디바운스 → 계산 ──────────────────── */
  const dPay = useDebounce(pay, 500);
  const dYears = useDebounce(years, 500);

  const result = useMemo(
    () => calcRetirementTax(dPay, dYears),
    [dPay, dYears]
  );

  /* ── IRP 연금전환 비교 ─────────────────────── */
  const irp = useMemo(() => {
    const t = result.retirementTax;
    return {
      lumpSum: t,
      short: Math.round(t * 0.7 * 10) / 10,
      long: Math.round(t * 0.6 * 10) / 10,
      savedShort: Math.round(t * 0.3 * 10) / 10,
      savedLong: Math.round(t * 0.4 * 10) / 10,
    };
  }, [result.retirementTax]);

  /* ── 6단계 데이터 ──────────────────────────── */
  const steps = [
    { n: "①", label: "근속연수공제", value: result.deduct1 },
    { n: "②", label: "환산급여", value: result.envSalary },
    { n: "③", label: "환산급여공제", value: result.deduct2 },
    { n: "④", label: "과세표준", value: result.taxBase },
    { n: "⑤", label: "환산산출세액", value: result.incomeTax },
    { n: "⑥", label: "최종 퇴직소득세", value: result.retirementTax },
  ];

  /* ── render ────────────────────────────────── */
  return (
    <div className="space-y-5 pb-2">
      {/* ──────────── 1. 입력 영역 ──────────── */}
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-5">
        <DualInput
          label="퇴직급여"
          value={pay}
          onChange={setPay}
          min={1_000}
          max={100_000}
          step={500}
          unit="만원"
          tooltip="퇴직 시 수령하는 총 퇴직급여 금액입니다. 비과세 소득은 포함하지 않습니다."
        />
        <DualInput
          label="근속연수"
          value={years}
          onChange={setYears}
          min={1}
          max={40}
          step={1}
          unit="년"
          tooltip="동일 사업장에서 근무한 총 기간(년)입니다. 1년 미만은 1년으로 계산합니다."
        />
      </section>

      {/* ──────────── 2. 절세 요약 배너 ─────── */}
      {irp.savedLong > 0 && (
        <section
          className="rounded-2xl border border-accent/25 px-5 py-4"
          style={{
            background:
              "linear-gradient(135deg, rgba(184,144,42,0.08) 0%, rgba(184,144,42,0.16) 100%)",
          }}
        >
          <p className="text-sm font-semibold" style={{ color: "#8B6914" }}>
            IRP 연금으로 받으면{" "}
            <span className="text-base font-extrabold text-accent">
              {fmtMan(irp.savedLong)}
            </span>
            을 더 아낄 수 있습니다
          </p>
        </section>
      )}

      {/* ──────────── 3. 결과 요약 카드 ─────── */}
      <section className="grid grid-cols-3 gap-3">
        {/* 퇴직소득세 — 가장 큰 카드 */}
        <div className="col-span-3 sm:col-span-1 rounded-2xl bg-primary/[0.06] border border-primary/15 px-5 py-4">
          <p className="text-xs font-medium text-muted-foreground">
            퇴직소득세
          </p>
          <p className="mt-1 text-2xl font-extrabold text-primary tabular-nums tracking-tight">
            {fmtMan(result.retirementTax)}
          </p>
        </div>

        {/* 실효세율 배지 */}
        <div className="rounded-2xl bg-card border border-border px-5 py-4">
          <p className="text-xs font-medium text-muted-foreground">실효세율</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums">
            {result.effectiveRate.toFixed(1)}
            <span className="text-base font-bold text-muted-foreground">%</span>
          </p>
        </div>

        {/* 예상 수령액 */}
        <div className="rounded-2xl bg-secondary/[0.06] border border-secondary/15 px-5 py-4">
          <p className="text-xs font-medium text-muted-foreground">
            예상 수령액
          </p>
          <p className="mt-1 text-2xl font-extrabold text-secondary tabular-nums tracking-tight">
            {fmtMan(dPay - result.retirementTax)}
          </p>
        </div>
      </section>

      {/* ──────────── 4. 계산 과정 (아코디언) ── */}
      <section className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        <button
          onClick={() => setStepsOpen((p) => !p)}
          className="flex w-full items-center justify-between px-5 py-4 text-sm font-semibold text-foreground hover:bg-muted/40 transition-colors"
        >
          <span>계산 과정 상세 보기</span>
          <svg
            className={`h-4 w-4 text-muted-foreground transition-transform duration-300 ${stepsOpen ? "rotate-180" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        <div
          className={`grid transition-[grid-template-rows] duration-300 ease-out ${stepsOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
        >
          <div className="overflow-hidden">
            <div className="space-y-2 px-5 pb-5">
              {steps.map((s, i) => (
                <div
                  key={i}
                  className={stepsOpen ? "animate-step" : ""}
                  style={
                    stepsOpen
                      ? { animationDelay: `${i * 80}ms` }
                      : undefined
                  }
                >
                  <div className="flex items-center justify-between rounded-xl bg-muted/50 px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {s.n}
                      </span>
                      <span className="text-sm font-medium text-foreground">
                        {s.label}
                        {TOOLTIPS[s.label] && (
                          <InfoTip text={TOOLTIPS[s.label]} />
                        )}
                      </span>
                    </div>
                    <span className="text-sm font-bold tabular-nums text-foreground">
                      {fmtMan(s.value)}
                    </span>
                  </div>
                </div>
              ))}

              {/* 계산 흐름 요약 */}
              <p className="pt-2 text-xs text-muted-foreground leading-relaxed text-center">
                퇴직급여 {fmtManShort(dPay)} → 근속연수공제 차감 →
                환산급여 산출 → 세율 적용 → 퇴직소득세{" "}
                <strong className="text-foreground">
                  {fmtMan(result.retirementTax)}
                </strong>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ──────────── 5. IRP 연금전환 비교 ───── */}
      <section className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        <div className="px-5 pt-4 pb-2">
          <h3 className="text-sm font-semibold text-foreground">
            IRP 연금전환 절세 비교
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            퇴직금을 IRP로 이체 후 연금 수령 시 세금 감면
          </p>
        </div>

        <div className="px-2 pb-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-muted-foreground">
                <th className="px-3 py-2 text-left font-medium">수령 방식</th>
                <th className="px-3 py-2 text-right font-medium">납부 세액</th>
                <th className="px-3 py-2 text-right font-medium">절세액</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {/* 일시금 */}
              <tr>
                <td className="px-3 py-3 font-medium">일시금 수령</td>
                <td className="px-3 py-3 text-right tabular-nums font-semibold">
                  {fmtMan(irp.lumpSum)}
                </td>
                <td className="px-3 py-3 text-right text-muted-foreground">
                  —
                </td>
              </tr>

              {/* 5~10년 연금 */}
              <tr>
                <td className="px-3 py-3">
                  <span className="font-medium">5~10년 연금</span>
                  <span className="ml-1.5 inline-block rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-bold text-success">
                    30% 감면
                  </span>
                </td>
                <td className="px-3 py-3 text-right tabular-nums font-semibold">
                  {fmtMan(irp.short)}
                </td>
                <td className="px-3 py-3 text-right tabular-nums font-semibold text-success">
                  -{fmtMan(irp.savedShort)}
                </td>
              </tr>

              {/* 10년 초과 */}
              <tr className="bg-success/[0.03]">
                <td className="px-3 py-3">
                  <span className="font-medium">10년 초과 연금</span>
                  <span className="ml-1.5 inline-block rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-bold text-success">
                    40% 감면
                  </span>
                </td>
                <td className="px-3 py-3 text-right tabular-nums font-bold">
                  {fmtMan(irp.long)}
                </td>
                <td className="px-3 py-3 text-right tabular-nums font-bold text-success">
                  -{fmtMan(irp.savedLong)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ──────────── 6. 법적 고지 (PRD 7.3) ── */}
      <section className="rounded-2xl border border-warning/25 bg-warning/[0.04] px-5 py-4 space-y-2.5">
        <p className="text-xs font-bold text-warning flex items-center gap-1.5">
          <svg
            className="h-3.5 w-3.5"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.168-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.457-1.515-2.625L8.485 2.495zM10 6a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 6zm0 9a1 1 0 100-2 1 1 0 000 2z"
              clipRule="evenodd"
            />
          </svg>
          법적 고지
        </p>
        <p className="text-xs text-muted-foreground leading-relaxed">
          본 서비스가 제공하는 세금 계산 결과는 참고용 정보이며, 법적 구속력이
          없습니다. 중요한 세금 결정 전에는 반드시 공인 세무사와 상담하시기
          바랍니다.
        </p>
        <ul className="text-[11px] text-muted-foreground leading-relaxed space-y-1">
          <li className="flex items-start gap-1.5">
            <span className="shrink-0 mt-[3px] h-1 w-1 rounded-full bg-muted-foreground" />
            비과세 소득(장해보상금 등) 미포함
          </li>
          <li className="flex items-start gap-1.5">
            <span className="shrink-0 mt-[3px] h-1 w-1 rounded-full bg-muted-foreground" />
            지방소득세(10%) 별도 — 최종 납부액은 약 1.1배
          </li>
          <li className="flex items-start gap-1.5">
            <span className="shrink-0 mt-[3px] h-1 w-1 rounded-full bg-muted-foreground" />
            중간정산 이력이 있는 경우 실제 세액과 차이 발생 가능
          </li>
          <li className="flex items-start gap-1.5">
            <span className="shrink-0 mt-[3px] h-1 w-1 rounded-full bg-muted-foreground" />
            임원 퇴직소득은 소득세법 제22조 3항에 따른 별도 계산 필요
          </li>
          <li className="flex items-start gap-1.5">
            <span className="shrink-0 mt-[3px] h-1 w-1 rounded-full bg-muted-foreground" />
            근속연수 1년 미만인 경우 별도 확인 필요
          </li>
        </ul>
      </section>
    </div>
  );
}
