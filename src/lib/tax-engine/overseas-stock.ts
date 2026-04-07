/**
 * 해외주식 양도소득세 계산 (PRD 부록 B)
 * 모든 금액 단위: 만원
 */
import { OVERSEAS_BASIC_DEDUCTION, OVERSEAS_TAX_RATE } from "./constants";

export interface OverseasStockTaxResult {
  /** 손익통산 후 순이익 (만원) */
  netGain: number;
  /** 기본공제 적용액 (만원, 최대 250) */
  basicDeduction: number;
  /** 과세표준 (만원) */
  taxBase: number;
  /** 양도소득세 22% (만원) */
  tax: number;
  /** 실효세율 (%) — 총 양도차익 대비 */
  effectiveRate: number;
}

/**
 * 해외주식 양도소득세
 *
 * 1. netGain = gains − losses − fees
 * 2. 기본공제 250만원
 * 3. 양도소득세 22% (양도소득세 20% + 지방소득세 2%)
 *
 * @param gains  총 양도차익 (만원)
 * @param losses 총 양도차손 (만원, 양수)
 * @param fees   거래 비용 (만원)
 */
export function calcOverseasStockTax(
  gains: number,
  losses: number,
  fees: number
): OverseasStockTaxResult {
  const netGain = Math.max(gains - losses - fees, 0);
  const basicDeduction = Math.min(netGain, OVERSEAS_BASIC_DEDUCTION);
  const taxBase = Math.max(netGain - OVERSEAS_BASIC_DEDUCTION, 0);
  const tax = taxBase * OVERSEAS_TAX_RATE;
  const effectiveRate = gains > 0 ? (tax / gains) * 100 : 0;

  return {
    netGain,
    basicDeduction,
    taxBase,
    tax,
    effectiveRate,
  };
}
