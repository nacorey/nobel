import { useState, useEffect } from "react";

/**
 * 입력값 디바운스 훅 (PRD 5.3: 계산기 응답 < 500ms)
 * 슬라이더/직접 입력 변경 후 지정 시간만큼 대기 후 값 반환
 */
export function useDebounce<T>(value: T, ms = 500): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return debounced;
}
