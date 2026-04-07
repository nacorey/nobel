/**
 * 연금저축 · IRP 세액공제 계산 (PRD 부록 B)
 * 모든 금액 단위: 만원
 */
import {
  PENSION_SALARY_THRESHOLD,
  PENSION_MAX,
  IRP_TOTAL_MAX,
  PENSION_RATE_HIGH,
  PENSION_RATE_LOW,
} from "./constants";

export interface PensionCreditResult {
  /** 적용 세액공제율 (%) */
  creditRate: number;
  /** 세액공제 금액 (만원) */
  creditAmount: number;
  /** 세액공제 대상 한도 (만원) — 연금저축+IRP 합산 */
  maxContrib: number;
}

/**
 * 연금저축 · IRP 세액공제
 *
 * - 총급여 5,500만원 이하 → 16.5%
 * - 총급여 5,500만원 초과 → 13.2%
 * - 연금저축 한도: 600만원
 * - IRP 합산 한도: 900만원
 *
 * @param salary       총급여 (만원)
 * @param annualContrib 연금저축 연간 납입액 (만원)
 * @param irpContrib    IRP 추가 납입액 (만원)
 */
export function calcPensionCredit(
  salary: number,
  annualContrib: number,
  irpContrib: number
): PensionCreditResult {
  const creditRate =
    salary <= PENSION_SALARY_THRESHOLD ? PENSION_RATE_HIGH : PENSION_RATE_LOW;

  // 연금저축: 600만원 한도
  const pensionApplied = Math.min(Math.max(annualContrib, 0), PENSION_MAX);

  // IRP: 연금저축 합산 900만원 한도
  const irpApplied = Math.min(
    Math.max(irpContrib, 0),
    IRP_TOTAL_MAX - pensionApplied
  );

  const totalApplied = pensionApplied + irpApplied;
  const creditAmount = totalApplied * (creditRate / 100);

  return {
    creditRate,
    creditAmount,
    maxContrib: IRP_TOTAL_MAX,
  };
}
