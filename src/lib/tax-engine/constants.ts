/**
 * 나의 노벨 재단 — 세금 상수 (모든 금액 단위: 만원)
 * 출처: my_nobel_prd_v1.1.md 부록 A / 부록 B
 */

// ─── 소득세 기본세율 ──────────────────────────────────────
export const INCOME_TAX_BRACKETS = [
  { limit: 1_400, rate: 0.06, deduction: 0 },
  { limit: 5_000, rate: 0.15, deduction: 126 },
  { limit: 8_800, rate: 0.24, deduction: 576 },
  { limit: 15_000, rate: 0.35, deduction: 1_544 },
  { limit: 30_000, rate: 0.38, deduction: 1_994 },
  { limit: 50_000, rate: 0.40, deduction: 2_594 },
  { limit: 100_000, rate: 0.42, deduction: 3_594 },
  { limit: Infinity, rate: 0.45, deduction: 6_594 },
] as const;

// ─── 근속연수공제 (2020년 이후) ───────────────────────────
export const SERVICE_YEAR_TIERS = [
  { maxYears: 5, base: 0, perYear: 100, offset: 0 },
  { maxYears: 10, base: 500, perYear: 200, offset: 5 },
  { maxYears: 20, base: 1_500, perYear: 250, offset: 10 },
  { maxYears: Infinity, base: 4_000, perYear: 300, offset: 20 },
] as const;

// ─── 환산급여공제 ─────────────────────────────────────────
export const CONVERTED_SALARY_TIERS = [
  { limit: 800, base: 0, rate: 1.0, from: 0 },
  { limit: 7_000, base: 800, rate: 0.6, from: 800 },
  { limit: 10_000, base: 4_520, rate: 0.55, from: 7_000 },
  { limit: 30_000, base: 6_170, rate: 0.45, from: 10_000 },
  { limit: Infinity, base: 15_170, rate: 0.35, from: 30_000 },
] as const;

// ─── 연금저축 · IRP ──────────────────────────────────────
export const PENSION_SALARY_THRESHOLD = 5_500;
export const PENSION_MAX = 600;
export const IRP_TOTAL_MAX = 900;
export const PENSION_RATE_HIGH = 16.5;
export const PENSION_RATE_LOW = 13.2;

// ─── ISA ─────────────────────────────────────────────────
export const ISA_TAX_FREE_GENERAL = 200;
export const ISA_TAX_FREE_LOW_INCOME = 400;
export const ISA_SEPARATE_RATE = 0.099;
export const REGULAR_TAX_RATE = 0.154;

// ─── 해외주식 ────────────────────────────────────────────
export const OVERSEAS_BASIC_DEDUCTION = 250;
export const OVERSEAS_TAX_RATE = 0.22;
