// 메인 계산 함수
export { calcRetirementTax } from "./retirement";
export { calcPensionCredit } from "./pension";
export { calcISATax } from "./isa";
export { calcOverseasStockTax } from "./overseas-stock";

// 헬퍼 (직접 사용 또는 테스트용)
export {
  getServiceYearDeduction,
  getConvertedSalaryDeduction,
  getIncomeTax,
} from "./retirement";

// 결과 타입
export type { RetirementTaxResult } from "./retirement";
export type { PensionCreditResult } from "./pension";
export type { ISATaxResult } from "./isa";
export type { OverseasStockTaxResult } from "./overseas-stock";
export { calcFinancialIncomeTax } from "./financial-income";
export type { FinancialIncomeResult } from "./financial-income";
