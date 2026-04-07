import { Account, AccountType } from "@/types/account";
import { TaxSavingsScore, TaxEvent } from "@/types/common";

export const MOCK_ACCOUNTS: Account[] = [
  {
    id: "acc-1",
    type: AccountType.PENSION_SAVINGS,
    name: "연금저축펀드",
    provider: "미래에셋증권",
    balance: 42_000_000,
    returnRate: 12.3,
    estimatedTax: 0,
    principal: 36_000_000,
  },
  {
    id: "acc-2",
    type: AccountType.IRP,
    name: "IRP",
    provider: "삼성증권",
    balance: 28_500_000,
    returnRate: 8.1,
    estimatedTax: 0,
    principal: 25_000_000,
  },
  {
    id: "acc-3",
    type: AccountType.ISA,
    name: "ISA 중개형",
    provider: "키움증권",
    balance: 35_200_000,
    returnRate: 15.4,
    estimatedTax: 890_000,
    principal: 30_000_000,
  },
  {
    id: "acc-4",
    type: AccountType.OVERSEAS_STOCK,
    name: "해외주식",
    provider: "미래에셋증권",
    balance: 31_620_000,
    returnRate: 5.2,
    estimatedTax: 1_540_000,
    principal: 28_000_000,
  },
  {
    id: "acc-5",
    type: AccountType.GENERAL,
    name: "일반 위탁계좌",
    provider: "NH투자증권",
    balance: 20_000_000,
    returnRate: 3.8,
    estimatedTax: 320_000,
    principal: 18_500_000,
  },
];

export const MOCK_TAX_SCORE: TaxSavingsScore = {
  total: 68,
  breakdown: [
    { category: "pension", label: "연금저축 납입률", score: 80, maxScore: 100, suggestion: "한도까지 120만원 남음" },
    { category: "irp", label: "IRP 활용", score: 60, maxScore: 100, suggestion: "IRP 추가 납입 고려" },
    { category: "isa", label: "ISA 활용", score: 45, maxScore: 100, suggestion: "ISA 개설을 추천합니다" },
    { category: "overseas", label: "해외주식 신고", score: 90, maxScore: 100 },
    { category: "financial", label: "금소종 관리", score: 70, maxScore: 100 },
  ],
};

export const MOCK_TAX_EVENTS: TaxEvent[] = [
  { id: "ev-1", title: "해외주식 양도세 신고", description: "매년 5월 확정신고", date: "2026-05-31", category: "deadline", isCompleted: false },
  { id: "ev-2", title: "종합소득세 신고", description: "금융소득 종합과세 대상자", date: "2026-05-31", category: "deadline", isCompleted: false },
  { id: "ev-3", title: "ISA 만기 도래", description: "3년 의무 보유 종료", date: "2026-05-22", category: "reminder", isCompleted: false },
  { id: "ev-4", title: "연금저축 납입 마감", description: "세액공제 한도 600만원", date: "2026-12-31", category: "info", isCompleted: false },
];

export interface TodoItem {
  label: string;
  done: boolean;
  href: string;
  dDay?: number;
}

export const MOCK_TODOS: TodoItem[] = [
  { label: "연금저축 납입 확인", done: true, href: "/tax/pension" },
  { label: "ISA 만기일 확인", done: false, href: "/tax/isa", dDay: 45 },
  { label: "해외주식 손익 정리", done: false, href: "/tax/overseas" },
];
