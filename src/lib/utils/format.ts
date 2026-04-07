/**
 * 원화 포맷팅 (예: 1,234,567원, 1.2억원)
 */
export function formatKRW(amount: number, compact = false): string {
  if (compact) {
    if (Math.abs(amount) >= 100_000_000) {
      return `${(amount / 100_000_000).toFixed(1)}억원`;
    }
    if (Math.abs(amount) >= 10_000) {
      return `${Math.floor(amount / 10_000).toLocaleString("ko-KR")}만원`;
    }
  }
  return `${amount.toLocaleString("ko-KR")}원`;
}

/**
 * 만원 단위 포맷 (예: 1,234만원)
 */
export function formatManWon(amount: number): string {
  const man = Math.floor(amount / 10_000);
  return `${man.toLocaleString("ko-KR")}만원`;
}

/**
 * 퍼센트 포맷 (예: 12.5%)
 */
export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * 숫자를 한국어 단위로 변환 (예: 1억 2,345만원)
 */
export function formatKRWFull(amount: number): string {
  if (amount === 0) return "0원";

  const isNegative = amount < 0;
  const abs = Math.abs(amount);
  const parts: string[] = [];

  const eok = Math.floor(abs / 100_000_000);
  const man = Math.floor((abs % 100_000_000) / 10_000);
  const rest = abs % 10_000;

  if (eok > 0) parts.push(`${eok.toLocaleString("ko-KR")}억`);
  if (man > 0) parts.push(`${man.toLocaleString("ko-KR")}만`);
  if (rest > 0 && eok === 0) parts.push(`${rest.toLocaleString("ko-KR")}`);

  return `${isNegative ? "-" : ""}${parts.join(" ")}원`;
}

/**
 * clsx 대체: 조건부 className 결합
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * 만원 단위 → "X억 Y만원" 또는 "Y만원" 포맷 (계산기 결과 표시용)
 */
export function fmtMan(v: number): string {
  const r = Math.round(v);
  if (r >= 10_000) {
    const eok = Math.floor(r / 10_000);
    const man = r % 10_000;
    return man > 0 ? `${eok}억 ${man.toLocaleString("ko-KR")}만원` : `${eok}억원`;
  }
  return `${r.toLocaleString("ko-KR")}만원`;
}
