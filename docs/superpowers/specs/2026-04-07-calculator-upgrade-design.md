# P0 계산기 업그레이드 설계 스펙

| 항목 | 내용 |
|------|------|
| 작성일 | 2026-04-07 |
| 범위 | 기존 3개 계산기 완성도 업그레이드 + 금융소득종합과세 신규 + 허브 리디자인 |
| 제외 | 퇴직소득세 계산기 (별도 스코프), 절세 스코어 기능 구현 (허브 CTA만 배치) |

---

## 1. 공통 코드 추출

### 1.1 `fmtMan` → `src/lib/utils/format.ts`

3개 계산기에 동일하게 복붙된 만원 포맷 함수를 기존 format.ts에 통합.

```typescript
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

기존 `formatManWon`과의 차이: `fmtMan`은 1억 이상을 `X억 Y만원` 형태로 처리. 두 함수 모두 유지 (용도가 다름).

### 1.2 `ResultBox` → `src/components/ui/ResultBox.tsx`

```typescript
interface ResultBoxProps {
  label: string;
  value: string;
  highlight?: boolean;
  className?: string;
}
```

- 기본: `rounded-xl bg-muted/50 px-4 py-3`
- highlight: `bg-primary/10 border border-primary/20`, value에 `text-primary`
- 각 계산기에서 로컬 ResultBox 정의 제거, import로 교체

---

## 2. 허브 리디자인 (`src/app/tax/page.tsx`)

### 레이아웃: 하이브리드

```
┌──────────────────────────┐
│  세금 계산기              │  ← Header
│  계좌 유형별 세금을 ...   │  ← 설명
├────────────┬─────────────┤
│ 연금저축·IRP │    ISA     │  ← 2열 그리드
│  세액공제    │ 손익통산    │
├────────────┼─────────────┤
│  해외주식    │  퇴직소득세  │
│  양도소득세  │  6단계 계산  │
├────────────┴─────────────┤
│  금융소득종합과세          │  ← col-span-2
│  2,000만원 초과 판별       │
├──────────────────────────┤
│ 🎯 내 절세 효율 점검하기   │  ← CTA 배너
│ 절세 스코어로 개선 포인트 확인 │  (navy gradient)
└──────────────────────────┘
```

### 카드 구조

각 계산기 카드:
- SVG 아이콘 (기존 CalculatorCard 아이콘 재활용)
- 제목 (font-semibold)
- 한줄 설명 (text-sm text-muted-foreground)
- 관련 계좌 Badge 1~2개 (Badge 컴포넌트 사용)
- Link로 감싸서 해당 `/tax/*` 페이지로 이동

절세 스코어 CTA:
- `bg-gradient-to-r from-nobel-navy to-nobel-blue` 배경
- 흰색 텍스트, 아이콘 + 제목 + 설명 + 화살표
- 링크: `/strategy` (절세 스코어가 구현되면 변경 가능, 현재는 전략 페이지로)

### 기존 CalculatorCard 컴포넌트

그리드형 카드는 인라인으로 렌더링 (기존 CalculatorCard는 리스트 스타일이라 구조가 다름). 기존 CalculatorCard 컴포넌트는 삭제하지 않고 유지 (다른 곳에서 사용 가능성).

---

## 3. 기존 계산기 업그레이드

### 3.1 공통 변경사항 (3개 모두 적용)

1. **로컬 `fmtMan` 삭제** → `import { fmtMan } from "@/lib/utils/format"`
2. **로컬 `ResultBox` 삭제** → `import ResultBox from "@/components/ui/ResultBox"`
3. **Accordion 추가** — 결과 영역과 LegalDisclaimer 사이에 배치
4. **Banner 문구 행동유도형으로 강화**

### 3.2 연금저축·IRP (`PensionCalculator.tsx`)

**Accordion 항목:**
- "세액공제란?" → 납입한 금액의 일정 비율을 연말정산 시 돌려받는 제도. 소득공제와 달리 세금 자체를 깎아줍니다.
- "공제율이 왜 다를까?" → 총급여 5,500만원 이하는 16.5%, 초과는 13.2%. 저소득자에게 더 높은 혜택을 주기 위한 설계입니다.

**Banner 강화:**
```
연말정산에서 {creditAmount}을 돌려받을 수 있습니다.
납입 한도까지 {maxContrib - pension - irp}만원 여유가 있습니다.
```
한도 도달 시: `"납입 한도를 최대로 활용하고 있습니다!"`

**기존 하단 bullet 텍스트**: Accordion으로 이동하므로 제거.

### 3.3 ISA (`IsaCalculator.tsx`)

**Accordion 항목:**
- "손익통산이란?" → 같은 ISA 계좌 내 수익과 손실을 상계한 뒤 순이익에만 과세하는 방식. 일반 계좌에서는 불가능합니다.
- "9.9% 분리과세 vs 15.4% 일반과세" → ISA는 비과세 한도 초과분에 9.9%만 과세. 일반 계좌는 이자·배당에 15.4%가 원천징수됩니다.

**Banner 강화:**
- 절세액 > 0: `"일반 계좌였다면 {일반세금}을 냈을 텐데, ISA로 {savedTax} 아꼈습니다"`
- 순수익 <= 0: `"손실이 수익보다 큽니다. ISA에서는 순수익이 0 이하면 세금이 없습니다"`

### 3.4 해외주식 (`OverseasStockCalculator.tsx`)

**Accordion 항목:**
- "양도소득세란?" → 주식을 팔아서 생긴 이익에 부과되는 세금. 해외주식은 연간 250만원까지 비과세입니다.
- "손익통산과 기본공제" → 같은 해 해외주식 손실과 이익을 합산한 뒤, 순이익에서 250만원을 공제합니다.

**Banner 강화:**
- 세금 있을 때: `"올해 예상 납부액 {tax} — 매년 5월 신고 필수. 손실 종목이 있다면 연내 매도로 절세 가능"`
- 세금 없을 때: 기존 유지 (이미 적절)

**기존 하단 bullet 텍스트**: Accordion으로 이동하므로 제거.

---

## 4. 금융소득종합과세 계산기 (신규)

### 4.1 컴포넌트: `FinancialIncomeCalculator.tsx`

**위치:** `src/features/calculator/components/FinancialIncomeCalculator.tsx`

**입력:**
- 이자소득 SliderInput: 0~5,000만원, step 50, tooltip "예금·적금 이자, 채권 이자 등"
- 배당소득 SliderInput: 0~5,000만원, step 50, tooltip "국내외 주식 배당금, 펀드 분배금 등"

**계산:** `calcFinancialIncomeTax(interest, dividend)` — 이미 `src/lib/tax-engine/financial-income.ts`에 구현됨.

**결과 표시:**

1. **게이지 바** — 2,000만원 대비 금융소득 비율 시각화
   - 구현: div 기반 progress bar (`usageRate` 사용)
   - 색상: <50% 초록, 50~80% 노랑, 80~100% 주황, >100% 빨강
   - 바 위에 `"{totalIncome}만원 / 2,000만원"` 텍스트

2. **Banner:**
   - 초과 시 (warning): `"금융소득 {totalIncome}만원 — 종합과세 대상입니다. ISA·비과세 채권으로 분산을 검토하세요"`
   - 미달 시 (success): `"2,000만원까지 {remaining}만원 여유 — 안전 구간입니다"`

3. **ResultBox 그리드 (2열):**
   - 금융소득 합계
   - 종합과세 여부 (예/아니오)
   - 잔여 여유분
   - 추가세 예상액 (highlight)

4. **Accordion:**
   - "종합과세란?" → 금융소득(이자+배당)이 연 2,000만원을 초과하면 다른 소득과 합산하여 6~45% 누진세율로 과세됩니다. 2,000만원 이하는 15.4% 원천징수로 종결됩니다.
   - "원천징수(15.4%)와 차이" → 2,000만원까지는 15.4%로 원천징수 분리과세. 초과분은 근로소득 등과 합산되어 최대 45%까지 세율이 올라갈 수 있습니다.

5. **LegalDisclaimer** — 하단

### 4.2 페이지: `src/app/tax/financial-income/page.tsx`

기존 패턴과 동일:
```typescript
import Header from "@/components/layout/Header";
import { FinancialIncomeCalculator } from "@/features/calculator";

export const metadata = { title: "금융소득종합과세" };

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

### 4.3 Barrel export 추가

`src/features/calculator/index.ts`에 추가:
```typescript
export { default as FinancialIncomeCalculator } from "./components/FinancialIncomeCalculator";
```

`src/lib/tax-engine/index.ts`에 추가:
```typescript
export { calcFinancialIncomeTax } from "./financial-income";
export type { FinancialIncomeResult } from "./financial-income";
```

---

## 5. 파일 변경 매트릭스

| 파일 | 작업 | 변경 크기 |
|------|------|-----------|
| `src/lib/utils/format.ts` | `fmtMan` 추가 | 소 |
| `src/components/ui/ResultBox.tsx` | 신규 | 소 |
| `src/lib/tax-engine/index.ts` | export 2줄 추가 | 소 |
| `src/features/calculator/components/PensionCalculator.tsx` | import 교체 + Accordion + Banner 강화 | 중 |
| `src/features/calculator/components/IsaCalculator.tsx` | import 교체 + Accordion + Banner 강화 | 중 |
| `src/features/calculator/components/OverseasStockCalculator.tsx` | import 교체 + Accordion + Banner 강화 | 중 |
| `src/features/calculator/components/FinancialIncomeCalculator.tsx` | 신규 | 대 |
| `src/features/calculator/index.ts` | export 1줄 추가 | 소 |
| `src/app/tax/page.tsx` | 하이브리드 그리드 리디자인 | 대 |
| `src/app/tax/financial-income/page.tsx` | 신규 | 소 |

---

## 6. 제외 사항

- 퇴직소득세 계산기 — 사용자 요청에 따라 이번 스코프 제외
- 절세 스코어 기능 구현 — 허브에 CTA 배너만 배치, 실제 기능은 별도 스코프
- 디바운스 — useMemo 동기 계산으로 500ms 이내 충족, 불필요
- SliderInput/Accordion/Banner/Badge/LegalDisclaimer — 기존 컴포넌트 변경 없음
- 라우팅 구조 변경 — `/tax/*` 하위 유지
- 테스트 코드 — tax-engine 로직 변경 없으므로 기존 테스트 유효
