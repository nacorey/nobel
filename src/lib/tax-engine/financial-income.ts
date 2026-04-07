/**
 * 금융소득종합과세 판정 (만원 단위)
 *
 * - 이자소득 + 배당소득 합계 2,000만원 초과 시 종합과세
 * - 2,000만원 이하: 원천징수 15.4% 분리과세 종결
 */
import { REGULAR_TAX_RATE } from "./constants";

const THRESHOLD = 2_000; // 만원

export interface FinancialIncomeResult {
  totalIncome: number;
  threshold: number;
  isOver: boolean;
  remaining: number;
  usageRate: number;
  estimatedAdditionalTax: number;
}

export function calcFinancialIncomeTax(
  interest: number,
  dividend: number
): FinancialIncomeResult {
  const totalIncome = interest + dividend;
  const isOver = totalIncome > THRESHOLD;
  const remaining = Math.max(THRESHOLD - totalIncome, 0);
  const usageRate = THRESHOLD > 0 ? (totalIncome / THRESHOLD) * 100 : 0;

  const excess = Math.max(totalIncome - THRESHOLD, 0);
  const estimatedAdditionalTax = isOver
    ? Math.max(excess * (0.24 - REGULAR_TAX_RATE), 0)
    : 0;

  return {
    totalIncome,
    threshold: THRESHOLD,
    isOver,
    remaining,
    usageRate: Math.round(usageRate * 10) / 10,
    estimatedAdditionalTax,
  };
}
