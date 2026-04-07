/**
 * 퇴직소득세 6단계 계산 (PRD 부록 A)
 * 모든 금액 단위: 만원
 */
import {
  INCOME_TAX_BRACKETS,
  SERVICE_YEAR_TIERS,
  CONVERTED_SALARY_TIERS,
} from "./constants";

// ─── 헬퍼 함수 (export for testing) ──────────────────────

/**
 * 근속연수공제 (Step 2)
 *
 * | 근속연수   | 공제액                          |
 * |-----------|-------------------------------|
 * | 5년 이하   | 100 × 연수                     |
 * | 6~10년    | 500 + 200 × (연수 − 5)          |
 * | 11~20년   | 1,500 + 250 × (연수 − 10)       |
 * | 20년 초과  | 4,000 + 300 × (연수 − 20)       |
 */
export function getServiceYearDeduction(years: number): number {
  const y = Math.max(Math.floor(years), 0);
  if (y === 0) return 0;

  for (const tier of SERVICE_YEAR_TIERS) {
    if (y <= tier.maxYears) {
      return tier.base + tier.perYear * (y - tier.offset);
    }
  }
  return 0;
}

/**
 * 환산급여공제 (Step 4)
 *
 * | 환산급여         | 공제액                           |
 * |-----------------|--------------------------------|
 * | 800 이하         | 전액                            |
 * | 800 ~ 7,000     | 800 + 초과분 × 60%              |
 * | 7,000 ~ 10,000  | 4,520 + 초과분 × 55%            |
 * | 10,000 ~ 30,000 | 6,170 + 초과분 × 45%            |
 * | 30,000 초과      | 15,170 + 초과분 × 35%           |
 */
export function getConvertedSalaryDeduction(envSalary: number): number {
  if (envSalary <= 0) return 0;

  for (const tier of CONVERTED_SALARY_TIERS) {
    if (envSalary <= tier.limit) {
      return tier.base + (envSalary - tier.from) * tier.rate;
    }
  }
  return 0;
}

/**
 * 소득세 기본세율 (누진공제 방식)
 *
 * 산출세액 = 과세표준 × 세율 − 누진공제
 */
export function getIncomeTax(taxBase: number): number {
  if (taxBase <= 0) return 0;

  for (const bracket of INCOME_TAX_BRACKETS) {
    if (taxBase <= bracket.limit) {
      return taxBase * bracket.rate - bracket.deduction;
    }
  }
  return 0;
}

// ─── 메인 함수 ───────────────────────────────────────────

export interface RetirementTaxResult {
  /** 근속연수공제 */
  deduct1: number;
  /** 환산급여 */
  envSalary: number;
  /** 환산급여공제 */
  deduct2: number;
  /** 과세표준 (환산급여 − 환산급여공제) */
  taxBase: number;
  /** 환산산출세액 */
  incomeTax: number;
  /** 최종 퇴직소득세 */
  retirementTax: number;
  /** 실효세율 (%) */
  effectiveRate: number;
}

/**
 * 퇴직소득세 6단계 계산
 *
 * Step 1: 퇴직소득금액 = retirementPay (비과세 소득 없음 가정)
 * Step 2: 근속연수공제 차감
 * Step 3: 환산급여 = (퇴직소득금액 − 근속연수공제) ÷ 근속연수 × 12
 * Step 4: 환산급여공제 차감 → 과세표준
 * Step 5: 환산산출세액 = 과세표준 × 기본세율
 * Step 6: 퇴직소득세 = 환산산출세액 ÷ 12 × 근속연수
 *
 * @param retirementPay 퇴직급여액 (만원)
 * @param yearsWorked   근속연수 (년)
 */
export function calcRetirementTax(
  retirementPay: number,
  yearsWorked: number
): RetirementTaxResult {
  const zero: RetirementTaxResult = {
    deduct1: 0,
    envSalary: 0,
    deduct2: 0,
    taxBase: 0,
    incomeTax: 0,
    retirementTax: 0,
    effectiveRate: 0,
  };

  if (retirementPay <= 0 || yearsWorked < 1) return zero;

  const years = Math.floor(yearsWorked);

  // Step 2
  const deduct1 = getServiceYearDeduction(years);
  const afterDeduct1 = Math.max(retirementPay - deduct1, 0);

  // Step 3
  const envSalary = (afterDeduct1 / years) * 12;

  // Step 4
  const deduct2 = getConvertedSalaryDeduction(envSalary);
  const taxBase = Math.max(envSalary - deduct2, 0);

  // Step 5
  const incomeTax = getIncomeTax(taxBase);

  // Step 6
  const retirementTax = (incomeTax / 12) * years;

  const effectiveRate =
    retirementPay > 0 ? (retirementTax / retirementPay) * 100 : 0;

  return {
    deduct1,
    envSalary,
    deduct2,
    taxBase,
    incomeTax,
    retirementTax,
    effectiveRate,
  };
}
