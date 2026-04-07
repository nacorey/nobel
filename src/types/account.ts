export enum AccountType {
  PENSION_SAVINGS = "PENSION_SAVINGS",
  IRP = "IRP",
  ISA = "ISA",
  OVERSEAS_STOCK = "OVERSEAS_STOCK",
  DOMESTIC_STOCK = "DOMESTIC_STOCK",
  GENERAL = "GENERAL",
}

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  [AccountType.PENSION_SAVINGS]: "연금저축",
  [AccountType.IRP]: "IRP",
  [AccountType.ISA]: "ISA",
  [AccountType.OVERSEAS_STOCK]: "해외주식",
  [AccountType.DOMESTIC_STOCK]: "국내주식",
  [AccountType.GENERAL]: "일반계좌",
};

export interface Account {
  id: string;
  type: AccountType;
  name: string;
  /** 증권사/은행명 */
  provider: string;
  /** 잔고 (원) */
  balance: number;
  /** 수익률 (%, e.g. 12.5) */
  returnRate: number;
  /** 예상 세금 (원) */
  estimatedTax: number;
  /** 투자 원금 (원) */
  principal: number;
}

export interface AccountSummary {
  /** 총 자산 */
  totalBalance: number;
  /** 총 투자 원금 */
  totalPrincipal: number;
  /** 총 수익 */
  totalReturn: number;
  /** 총 수익률 (%) */
  totalReturnRate: number;
  /** 총 예상 세금 */
  totalEstimatedTax: number;
  /** 계좌 수 */
  accountCount: number;
}
