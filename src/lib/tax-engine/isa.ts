/**
 * ISA 손익통산 후 세금 계산 (PRD 부록 B)
 * 모든 금액 단위: 만원
 */
import {
  ISA_TAX_FREE_GENERAL,
  ISA_TAX_FREE_LOW_INCOME,
  ISA_SEPARATE_RATE,
  REGULAR_TAX_RATE,
} from "./constants";

export interface ISATaxResult {
  /** 손익통산 후 순수익 (만원) */
  netProfit: number;
  /** 비과세 한도 (만원) */
  taxFreeLimit: number;
  /** 과세 대상 금액 (만원) */
  taxableAmount: number;
  /** ISA 분리과세 9.9% (만원) */
  tax: number;
  /** 일반과세(15.4%) 대비 절세액 (만원) */
  savedTax: number;
}

/**
 * ISA 세금 계산
 *
 * 1. 손익통산: netProfit = profit − loss
 * 2. 비과세: 일반형 200만원 / 서민형 400만원
 * 3. 초과분 분리과세 9.9%
 * 4. savedTax = 일반과세(profit × 15.4%) − ISA세금
 *
 * @param profit      총 수익 (만원)
 * @param loss        총 손실 (만원, 양수)
 * @param accountType 'general' | 'lowincome'
 */
export function calcISATax(
  profit: number,
  loss: number,
  accountType: "general" | "lowincome"
): ISATaxResult {
  const netProfit = Math.max(profit - loss, 0);

  const taxFreeLimit =
    accountType === "lowincome"
      ? ISA_TAX_FREE_LOW_INCOME
      : ISA_TAX_FREE_GENERAL;

  const taxableAmount = Math.max(netProfit - taxFreeLimit, 0);
  const tax = taxableAmount * ISA_SEPARATE_RATE;

  // 비교: ISA 없이 전체 수익에 15.4% 원천징수
  const regularTax = profit * REGULAR_TAX_RATE;
  const savedTax = regularTax - tax;

  return {
    netProfit,
    taxFreeLimit,
    taxableAmount,
    tax,
    savedTax,
  };
}
