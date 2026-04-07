# P0 계산기 업그레이드 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade 3 existing calculators with shared code extraction, Accordion explanations, and action-oriented banners; add a new FinancialIncomeTax calculator; redesign the tax hub as a hybrid grid layout.

**Architecture:** Extract duplicated `fmtMan` and `ResultBox` into shared modules first. Upgrade each calculator component in-place, replacing local duplicates with shared imports and adding Accordion + improved Banner text. Add the new FinancialIncomeCalculator using the existing `calcFinancialIncomeTax` engine. Redesign `/tax` hub as 2-col grid with CTA banner.

**Tech Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, existing tax-engine pure functions.

---

### Task 1: Shared infrastructure — `fmtMan` utility

**Files:**
- Modify: `src/lib/utils/format.ts:57` (append after `cn` function)
- Modify: `src/lib/tax-engine/__tests__/` (add fmtMan test)

- [ ] **Step 1: Add `fmtMan` to format.ts**

Add this function at the end of `src/lib/utils/format.ts`:

```typescript
/**
 * 만원 단위 → "X억 Y만원" 또는 "Y만원" 포맷 (계산기 결과 표시용)
 */
export function fmtMan(v: number): string {
  const r = Math.round(v);
  if (r >= 10_000) {
    const eok = Math.floor(r / 10_000);
    const man = r % 10_000;
    return man > 0 ? `${eok}억 ${man.toLocaleString("ko-KR")}만원` : `${eok}억원`;
  }
  return `${r.toLocaleString("ko-KR")}만원`;
}
```

- [ ] **Step 2: Write test for fmtMan**

Create `src/lib/utils/__tests__/format.test.ts`:

```typescript
import { fmtMan } from "../format";

describe("fmtMan", () => {
  test.each([
    [0, "0만원"],
    [100, "100만원"],
    [1_234, "1,234만원"],
    [10_000, "1억원"],
    [12_345, "1억 2,345만원"],
    [20_000, "2억원"],
    [100_500, "10억 500만원"],
  ])("fmtMan(%d) → %s", (input, expected) => {
    expect(fmtMan(input)).toBe(expected);
  });

  test("rounds to nearest integer", () => {
    expect(fmtMan(99.7)).toBe("100만원");
    expect(fmtMan(99.2)).toBe("99만원");
  });
});
```

- [ ] **Step 3: Run test**

Run: `pnpm jest src/lib/utils/__tests__/format.test.ts --verbose`
Expected: All tests PASS

- [ ] **Step 4: Commit**

```bash
git add src/lib/utils/format.ts src/lib/utils/__tests__/format.test.ts
git commit -m "feat: extract fmtMan utility to shared format module"
```

---

### Task 2: Shared infrastructure — `ResultBox` component

**Files:**
- Create: `src/components/ui/ResultBox.tsx`

- [ ] **Step 1: Create ResultBox component**

Create `src/components/ui/ResultBox.tsx`:

```tsx
import { cn } from "@/lib/utils/format";

interface ResultBoxProps {
  label: string;
  value: string;
  highlight?: boolean;
  className?: string;
}

export default function ResultBox({
  label,
  value,
  highlight = false,
  className,
}: ResultBoxProps) {
  return (
    <div
      className={cn(
        "rounded-xl px-4 py-3",
        highlight
          ? "bg-primary/10 border border-primary/20"
          : "bg-muted/50",
        className
      )}
    >
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-0.5 text-lg font-bold tabular-nums",
          highlight && "text-primary"
        )}
      >
        {value}
      </p>
    </div>
  );
}
```

- [ ] **Step 2: Verify build**

Run: `pnpm build 2>&1 | tail -5`
Expected: Build succeeds (unused component is fine, no errors)

- [ ] **Step 3: Commit**

```bash
git add src/components/ui/ResultBox.tsx
git commit -m "feat: add shared ResultBox UI component"
```

---

### Task 3: Shared infrastructure — tax-engine exports + Tailwind color tokens

**Files:**
- Modify: `src/lib/tax-engine/index.ts`
- Modify: `tailwind.config.ts:12` (inside `extend.colors`)

- [ ] **Step 1: Add FinancialIncome exports to tax-engine index**

In `src/lib/tax-engine/index.ts`, add after the existing exports:

```typescript
export { calcFinancialIncomeTax } from "./financial-income";
export type { FinancialIncomeResult } from "./financial-income";
```

- [ ] **Step 2: Add missing Nobel color tokens to Tailwind config**

Several existing components use `nobel-navy`, `nobel-blue`, `nobel-gold` classes but they are not defined in `tailwind.config.ts`. Add them inside `extend.colors`:

In `tailwind.config.ts`, inside the `colors` object (after the `destructive` entry at line 29), add:

```typescript
        "nobel-navy": "#1B3A5C",
        "nobel-blue": "#2D5A8C",
        "nobel-gold": "#B8902A",
```

- [ ] **Step 3: Verify build**

Run: `pnpm build 2>&1 | tail -5`
Expected: Build succeeds

- [ ] **Step 4: Commit**

```bash
git add src/lib/tax-engine/index.ts tailwind.config.ts
git commit -m "feat: add financial-income tax-engine exports and Nobel color tokens"
```

---

### Task 4: Upgrade PensionCalculator

**Files:**
- Modify: `src/features/calculator/components/PensionCalculator.tsx` (full rewrite)

- [ ] **Step 1: Rewrite PensionCalculator with shared imports, Accordion, improved Banner**

Replace the entire contents of `src/features/calculator/components/PensionCalculator.tsx`:

```tsx
"use client";

import { useState, useMemo } from "react";
import SliderInput from "@/components/ui/SliderInput";
import Banner from "@/components/ui/Banner";
import LegalDisclaimer from "@/components/ui/LegalDisclaimer";
import ResultBox from "@/components/ui/ResultBox";
import Accordion from "@/components/ui/Accordion";
import { fmtMan } from "@/lib/utils/format";
import { calcPensionCredit } from "@/lib/tax-engine";

const ACCORDION_ITEMS = [
  {
    title: "세액공제란?",
    content:
      "납입한 금액의 일정 비율을 연말정산 시 돌려받는 제도입니다. 소득공제와 달리 과세표준이 아닌 세금 자체를 깎아주기 때문에 실질 혜택이 더 직접적입니다.",
  },
  {
    title: "공제율이 왜 다를까?",
    content:
      "총급여 5,500만원 이하는 16.5%, 초과는 13.2%가 적용됩니다. 상대적으로 소득이 낮은 분에게 더 높은 혜택을 주기 위한 세법 설계입니다.",
  },
];

export default function PensionCalculator() {
  const [salary, setSalary] = useState(5000);
  const [pension, setPension] = useState(400);
  const [irp, setIrp] = useState(300);

  const result = useMemo(
    () => calcPensionCredit(salary, pension, irp),
    [salary, pension, irp]
  );

  const totalContrib = Math.min(pension, 600) + Math.min(irp, result.maxContrib - Math.min(pension, 600));
  const remaining = result.maxContrib - totalContrib;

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
        {remaining > 0 ? (
          <>
            연말정산에서 <strong>{fmtMan(result.creditAmount)}</strong>을 돌려받을
            수 있습니다. 한도까지 <strong>{fmtMan(remaining)}</strong> 여유가
            있습니다.
          </>
        ) : (
          <>
            납입 한도를 최대로 활용하고 있습니다! 예상 공제액{" "}
            <strong>{fmtMan(result.creditAmount)}</strong> (공제율{" "}
            {result.creditRate}%)
          </>
        )}
      </Banner>

      <div className="grid grid-cols-2 gap-3">
        <ResultBox label="세액공제 금액" value={fmtMan(result.creditAmount)} highlight />
        <ResultBox label="적용 공제율" value={`${result.creditRate}%`} />
        <ResultBox label="합산 한도" value={fmtMan(result.maxContrib)} />
        <ResultBox label="잔여 한도" value={fmtMan(remaining)} />
      </div>

      <Accordion items={ACCORDION_ITEMS} />

      <LegalDisclaimer />
    </div>
  );
}
```

- [ ] **Step 2: Verify build**

Run: `pnpm build 2>&1 | tail -5`
Expected: Build succeeds

- [ ] **Step 3: Commit**

```bash
git add src/features/calculator/components/PensionCalculator.tsx
git commit -m "feat: upgrade PensionCalculator with shared imports, Accordion, action banner"
```

---

### Task 5: Upgrade IsaCalculator

**Files:**
- Modify: `src/features/calculator/components/IsaCalculator.tsx` (full rewrite)

- [ ] **Step 1: Rewrite IsaCalculator with shared imports, Accordion, improved Banner**

Replace the entire contents of `src/features/calculator/components/IsaCalculator.tsx`:

```tsx
"use client";

import { useState, useMemo } from "react";
import SliderInput from "@/components/ui/SliderInput";
import Banner from "@/components/ui/Banner";
import LegalDisclaimer from "@/components/ui/LegalDisclaimer";
import ResultBox from "@/components/ui/ResultBox";
import Accordion from "@/components/ui/Accordion";
import { fmtMan } from "@/lib/utils/format";
import { calcISATax } from "@/lib/tax-engine";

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

  const result = useMemo(
    () => calcISATax(profit, loss, isLowIncome ? "lowincome" : "general"),
    [profit, loss, isLowIncome]
  );

  const regularTax = profit * 0.154;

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
      ) : result.netProfit <= 0 ? (
        <Banner variant="info">
          손실이 수익보다 큽니다. ISA에서는 순수익이 0 이하면 세금이 없습니다.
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
```

- [ ] **Step 2: Verify build**

Run: `pnpm build 2>&1 | tail -5`
Expected: Build succeeds

- [ ] **Step 3: Commit**

```bash
git add src/features/calculator/components/IsaCalculator.tsx
git commit -m "feat: upgrade IsaCalculator with shared imports, Accordion, action banner"
```

---

### Task 6: Upgrade OverseasStockCalculator

**Files:**
- Modify: `src/features/calculator/components/OverseasStockCalculator.tsx` (full rewrite)

- [ ] **Step 1: Rewrite OverseasStockCalculator with shared imports, Accordion, improved Banner**

Replace the entire contents of `src/features/calculator/components/OverseasStockCalculator.tsx`:

```tsx
"use client";

import { useState, useMemo } from "react";
import SliderInput from "@/components/ui/SliderInput";
import Banner from "@/components/ui/Banner";
import LegalDisclaimer from "@/components/ui/LegalDisclaimer";
import ResultBox from "@/components/ui/ResultBox";
import Accordion from "@/components/ui/Accordion";
import { fmtMan } from "@/lib/utils/format";
import { calcOverseasStockTax } from "@/lib/tax-engine";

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
```

- [ ] **Step 2: Verify build**

Run: `pnpm build 2>&1 | tail -5`
Expected: Build succeeds

- [ ] **Step 3: Commit**

```bash
git add src/features/calculator/components/OverseasStockCalculator.tsx
git commit -m "feat: upgrade OverseasStockCalculator with shared imports, Accordion, action banner"
```

---

### Task 7: New FinancialIncomeCalculator + page

**Files:**
- Create: `src/features/calculator/components/FinancialIncomeCalculator.tsx`
- Modify: `src/features/calculator/index.ts`
- Create: `src/app/tax/financial-income/page.tsx`

- [ ] **Step 1: Create FinancialIncomeCalculator component**

Create `src/features/calculator/components/FinancialIncomeCalculator.tsx`:

```tsx
"use client";

import { useState, useMemo } from "react";
import SliderInput from "@/components/ui/SliderInput";
import Banner from "@/components/ui/Banner";
import LegalDisclaimer from "@/components/ui/LegalDisclaimer";
import ResultBox from "@/components/ui/ResultBox";
import Accordion from "@/components/ui/Accordion";
import { fmtMan, cn } from "@/lib/utils/format";
import { calcFinancialIncomeTax } from "@/lib/tax-engine";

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

  const result = useMemo(
    () => calcFinancialIncomeTax(interest, dividend),
    [interest, dividend]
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
```

- [ ] **Step 2: Add barrel export**

In `src/features/calculator/index.ts`, add this line at the end:

```typescript
export { default as FinancialIncomeCalculator } from "./components/FinancialIncomeCalculator";
```

- [ ] **Step 3: Create page**

Create `src/app/tax/financial-income/page.tsx`:

```tsx
import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import { FinancialIncomeCalculator } from "@/features/calculator";

export const metadata: Metadata = { title: "금융소득종합과세" };

export default function FinancialIncomePage() {
  return (
    <>
      <Header title="금융소득종합과세" backHref="/tax" />
      <div className="px-4 pt-4">
        <FinancialIncomeCalculator />
      </div>
    </>
  );
}
```

- [ ] **Step 4: Verify build**

Run: `pnpm build 2>&1 | tail -5`
Expected: Build succeeds

- [ ] **Step 5: Commit**

```bash
git add src/features/calculator/components/FinancialIncomeCalculator.tsx src/features/calculator/index.ts src/app/tax/financial-income/page.tsx
git commit -m "feat: add FinancialIncomeCalculator with gauge bar and page route"
```

---

### Task 8: Hub redesign — `/tax/page.tsx`

**Files:**
- Modify: `src/app/tax/page.tsx` (full rewrite)

- [ ] **Step 1: Rewrite tax hub with hybrid grid layout**

Replace the entire contents of `src/app/tax/page.tsx`:

```tsx
import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Badge from "@/components/ui/Badge";

export const metadata: Metadata = { title: "세금 계산기" };

interface CalcGridItem {
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
  badges: { label: string; variant: "default" | "success" | "accent" }[];
  colSpan?: boolean;
}

const calculators: CalcGridItem[] = [
  {
    title: "연금저축 · IRP",
    description: "세액공제 계산",
    href: "/tax/pension",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    badges: [
      { label: "연금저축", variant: "default" },
      { label: "IRP", variant: "default" },
    ],
  },
  {
    title: "ISA",
    description: "손익통산 · 비과세",
    href: "/tax/isa",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
      </svg>
    ),
    badges: [{ label: "ISA", variant: "success" }],
  },
  {
    title: "해외주식",
    description: "양도소득세",
    href: "/tax/overseas",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
      </svg>
    ),
    badges: [{ label: "해외주식", variant: "accent" }],
  },
  {
    title: "퇴직소득세",
    description: "6단계 세금 계산",
    href: "/tax/retirement",
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0M12 12.75h.008v.008H12v-.008z" />
      </svg>
    ),
    badges: [{ label: "IRP", variant: "default" }],
  },
  {
    title: "금융소득종합과세",
    description: "2,000만원 초과 판별",
    href: "/tax/financial-income",
    colSpan: true,
    icon: (
      <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
      </svg>
    ),
    badges: [{ label: "이자", variant: "default" }, { label: "배당", variant: "default" }],
  },
];

export default function TaxHubPage() {
  return (
    <>
      <Header title="세금 계산기" />
      <div className="space-y-4 px-4 pt-4">
        <p className="text-sm text-muted-foreground">
          계좌 유형별 세금을 계산하고 절세 방법을 확인하세요
        </p>

        {/* 계산기 2열 그리드 */}
        <div className="grid grid-cols-2 gap-3">
          {calculators.map((calc) => (
            <Link
              key={calc.href}
              href={calc.href}
              className={`group rounded-2xl border border-border bg-card p-4 transition-all hover:shadow-md hover:border-primary/30 active:scale-[0.98] ${
                calc.colSpan ? "col-span-2" : ""
              }`}
            >
              <div className={calc.colSpan ? "flex items-center gap-4" : ""}>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  {calc.icon}
                </div>
                <div className={calc.colSpan ? "flex-1" : "mt-3"}>
                  <h3 className="font-semibold text-card-foreground text-sm">
                    {calc.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {calc.description}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {calc.badges.map((b) => (
                      <Badge key={b.label} variant={b.variant} className="text-[10px] px-1.5 py-0">
                        {b.label}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* 절세 스코어 CTA 배너 */}
        <Link
          href="/strategy"
          className="flex items-center gap-4 rounded-2xl bg-gradient-to-r from-nobel-navy to-nobel-blue p-5 transition-all hover:opacity-95 active:scale-[0.99]"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15">
            <svg className="h-7 w-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-white">
              내 절세 효율 점검하기
            </h3>
            <p className="mt-0.5 text-sm text-white/70">
              절세 스코어로 개선 포인트를 확인하세요
            </p>
          </div>
          <svg className="h-5 w-5 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </>
  );
}
```

- [ ] **Step 2: Verify build**

Run: `pnpm build 2>&1 | tail -5`
Expected: Build succeeds

- [ ] **Step 3: Verify dev server renders correctly**

Run: `pnpm dev` and check:
- `http://localhost:3000/tax` — 5 grid cards + CTA banner
- `http://localhost:3000/tax/financial-income` — new calculator page
- `http://localhost:3000/tax/pension` — upgraded calculator
- `http://localhost:3000/tax/isa` — upgraded calculator
- `http://localhost:3000/tax/overseas` — upgraded calculator

- [ ] **Step 4: Commit**

```bash
git add src/app/tax/page.tsx
git commit -m "feat: redesign tax hub with hybrid grid layout and score CTA"
```

---

### Task 9: Final verification

- [ ] **Step 1: Run all existing tests**

Run: `pnpm jest --verbose`
Expected: All existing tax-engine tests + new fmtMan test pass

- [ ] **Step 2: Run lint**

Run: `pnpm lint`
Expected: No errors

- [ ] **Step 3: Run production build**

Run: `pnpm build`
Expected: Build succeeds with no warnings on modified files
