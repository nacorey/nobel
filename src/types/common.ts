/** 절세 스코어 (0 ~ 100) */
export interface TaxSavingsScore {
  total: number;
  breakdown: ScoreItem[];
}

export interface ScoreItem {
  category: string;
  label: string;
  score: number;
  maxScore: number;
  suggestion?: string;
}

/** 세금 캘린더 이벤트 */
export interface TaxEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  category: "deadline" | "reminder" | "info";
  isCompleted: boolean;
}

/** 절세 전략 시나리오 */
export interface TaxStrategy {
  id: string;
  title: string;
  description: string;
  estimatedSaving: number;
  difficulty: "easy" | "medium" | "hard";
  steps: string[];
}

/** 공통 포맷 옵션 */
export interface FormatOptions {
  locale?: string;
  showSign?: boolean;
  compact?: boolean;
}
