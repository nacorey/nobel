/** 소득세 기본세율 구간 */
export interface TaxBracket {
  /** 과세표준 상한 (초과 시 다음 구간) */
  threshold: number;
  /** 세율 (소수점, e.g. 0.06 = 6%) */
  rate: number;
  /** 누진공제액 (원) */
  progressiveDeduction: number;
}

// ─── 연금저축 / IRP ──────────────────────────────────────────

export interface PensionTaxInput {
  /** 총급여 (원) */
  annualSalary: number;
  /** 연금저축 연간 납입액 (원) */
  pensionContribution: number;
  /** IRP 추가 납입액 (원) */
  irpContribution: number;
}

export interface PensionTaxResult {
  /** 세액공제 대상 총액 (한도 적용 후) */
  totalApplied: number;
  /** 연금저축 적용액 */
  pensionApplied: number;
  /** IRP 적용액 */
  irpApplied: number;
  /** 적용 공제율 */
  taxCreditRate: number;
  /** 세액공제 금액 */
  taxCredit: number;
}

// ─── ISA ─────────────────────────────────────────────────────

export interface IsaTaxInput {
  /** 총 수익 (원) */
  totalProfit: number;
  /** 총 손실 (원, 양수로 입력) */
  totalLoss: number;
  /** 서민형 여부 */
  isLowIncome: boolean;
}

export interface IsaTaxResult {
  /** 손익통산 후 순수익 */
  netProfit: number;
  /** 비과세 한도 */
  taxFreeLimit: number;
  /** 비과세 적용액 */
  taxFreeAmount: number;
  /** 과세 대상 금액 */
  taxableAmount: number;
  /** 분리과세 9.9% */
  separateTax: number;
  /** 일반과세 시 세금 (15.4%) — 비교용 */
  regularTax: number;
  /** 절세액 */
  taxSaved: number;
}

// ─── 해외주식 양도소득세 ────────────────────────────────────

export interface OverseasStockTaxInput {
  /** 총 양도차익 (원) */
  totalGains: number;
  /** 총 양도차손 (원, 양수로 입력) */
  totalLosses: number;
}

export interface OverseasStockTaxResult {
  /** 손익통산 후 순이익 */
  netGain: number;
  /** 기본공제 (250만원) */
  basicDeduction: number;
  /** 과세표준 */
  taxableAmount: number;
  /** 양도소득세 (20%) */
  capitalGainsTax: number;
  /** 지방소득세 (2%) */
  localTax: number;
  /** 총 세금 (22%) */
  totalTax: number;
}

// ─── 퇴직소득세 (6단계) ────────────────────────────────────

export interface RetirementTaxInput {
  /** 퇴직급여액 (원) */
  retirementPay: number;
  /** 근속연수 (년) */
  yearsOfService: number;
  /** 비과세 소득 (원, 기본 0) */
  nonTaxableAmount?: number;
  /** 지방소득세 포함 여부 */
  includeLocalTax?: boolean;
}

export interface RetirementTaxStep {
  step: number;
  label: string;
  description: string;
  amount: number;
}

export interface IrpPensionComparison {
  /** 일시금 수령 시 세금 */
  lumpSum: number;
  /** 5~10년 연금 수령 시 세금 (30% 감면) */
  shortTermPension: number;
  /** 10년 초과 연금 수령 시 세금 (40% 감면) */
  longTermPension: number;
  /** 5~10년 연금 절세액 */
  shortTermSaved: number;
  /** 10년 초과 연금 절세액 */
  longTermSaved: number;
}

export interface RetirementTaxResult {
  steps: RetirementTaxStep[];
  /** Step 1: 퇴직소득금액 */
  retirementIncome: number;
  /** Step 2: 근속연수공제 */
  serviceYearDeduction: number;
  /** Step 3: 환산급여 */
  convertedSalary: number;
  /** Step 4: 환산급여공제 후 과세표준 */
  taxBase: number;
  /** Step 5: 환산산출세액 */
  convertedTax: number;
  /** Step 6: 최종 퇴직소득세 */
  finalTax: number;
  /** 지방소득세 (10%) */
  localTax: number;
  /** 총 세금 (퇴직소득세 + 지방소득세) */
  totalTax: number;
  /** 실효세율 */
  effectiveTaxRate: number;
  /** IRP 연금전환 비교 */
  irpComparison: IrpPensionComparison;
}

// ─── 금융소득종합과세 ──────────────────────────────────────

export interface FinancialIncomeTaxInput {
  /** 이자소득 (원) */
  interestIncome: number;
  /** 배당소득 (원) */
  dividendIncome: number;
}

export interface FinancialIncomeTaxResult {
  /** 금융소득 합계 */
  totalFinancialIncome: number;
  /** 종합과세 기준 (2,000만원) */
  threshold: number;
  /** 종합과세 대상 여부 */
  isOverThreshold: boolean;
  /** 잔여 여유분 (기준 미달 시) */
  remainingAllowance: number;
  /** 사용률 (%) */
  usageRate: number;
  /** 초과분 추가 세액 (추정) */
  estimatedAdditionalTax: number;
}
