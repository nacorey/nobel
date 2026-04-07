# 홈 대시보드 & 글로벌 레이아웃 설계 스펙

| 항목 | 내용 |
|------|------|
| 작성일 | 2026-04-07 |
| 범위 | 글로벌 레이아웃 (다크모드), 홈 대시보드 리디자인, 절세 스코어 카드, 모크 데이터 |
| 제외 | 계좌 페이지 구현, 전략 페이지 구현, 마이페이지 구현, 실제 API 연동 |

---

## 1. ThemeProvider — 다크모드 관리

### `src/components/layout/ThemeProvider.tsx`

클라이언트 컴포넌트. React Context로 테마 상태 관리.

```typescript
interface ThemeContextValue {
  theme: "light" | "dark";
  toggleTheme: () => void;
}
```

**동작:**
- 초기화: `localStorage.getItem("theme")` → 없으면 `window.matchMedia("(prefers-color-scheme: dark)")` 폴백
- 토글: `document.documentElement.classList.toggle("dark")` + localStorage 저장
- 초기 깜빡임 방지: layout.tsx의 `<head>`에 인라인 스크립트로 초기 클래스 적용 (ThemeProvider 로드 전)

**Export:**
- `ThemeProvider` — children을 감싸는 Context Provider
- `useTheme()` — `{ theme, toggleTheme }` 반환하는 커스텀 훅

### `src/app/layout.tsx` 수정

- `<body>` 안에서 `<ThemeProvider>`로 children + BottomNav 감싸기
- `<head>` 안에 FOUC 방지 인라인 스크립트:
  ```html
  <script dangerouslySetInnerHTML={{ __html: `
    (function(){try{var t=localStorage.getItem('theme');
    if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme:dark)').matches))
    document.documentElement.classList.add('dark')}catch(e){}})()
  `}} />
  ```

---

## 2. HomeHeader — 홈 전용 상단 헤더

### `src/features/dashboard/components/HomeHeader.tsx`

클라이언트 컴포넌트 (`useTheme` 사용).

**레이아웃:**
```
┌─────────────────────────────────────┐
│  노벨               🌙  🔔         │
│  (로고, font-bold)   토글  알림     │
└─────────────────────────────────────┘
```

- 왼쪽: "노벨" 텍스트 로고 (text-lg font-bold text-primary)
- 오른쪽: 다크모드 토글 버튼 (☀️ light / 🌙 dark, `useTheme().toggleTheme`) + 알림 벨 아이콘 (UI only, 우상단 빨간 점)
- 스타일: `sticky top-0 z-30 h-14 border-b border-border bg-background/80 backdrop-blur-md` (기존 Header와 동일)
- SVG 아이콘 사용 (이모지 아님)

---

## 3. 홈 대시보드 리디자인

### `src/app/page.tsx`

서버 컴포넌트. 클라이언트 컴포넌트는 각각 import.

**섹션 구성 (위→아래):**

### 3.1 히어로 영역

2열 그리드 (`grid grid-cols-5 gap-4`):

- **왼쪽 (col-span-3):** 절세 가능액 강조
  - "올해 절세 가능액" 라벨 (text-sm text-muted-foreground)
  - "127만원" 큰 숫자 (text-4xl font-bold text-success)
  - "총 자산 1억 5,732만원 · 수익률 +8.6%" 서브 텍스트 (text-xs)

- **오른쪽 (col-span-2):** ScoreGauge (md 사이즈)
  - 아래에 "절세 스코어" 라벨

전체를 Card 컴포넌트로 감싸서 하나의 히어로 블록으로 표현.

### 3.2 이번 달 할 일

`TodoCard` 컴포넌트 3개 세로 나열.

각 카드:
- 왼쪽: 완료 체크 원형 (기존 스타일 유지)
- 가운데: 제목 + D-day 또는 완료 표시
- 오른쪽: 관련 계산기 바로가기 화살표 (Link)

모크 데이터:
```typescript
{ label: "연금저축 납입 확인", done: true, href: "/tax/pension" }
{ label: "ISA 만기일 확인", dDay: 45, href: "/tax/isa" }
{ label: "해외주식 손익 정리", dDay: null, href: "/tax/overseas" }
```

### 3.3 계좌별 요약 가로 스크롤

`AccountCarousel` 컴포넌트.

- 가로 스크롤: `overflow-x-auto flex gap-3 snap-x snap-mandatory pb-2`
- `-webkit-overflow-scrolling: touch` (모바일 부드러운 스크롤)
- 각 카드: `min-w-[160px] snap-start`
  - 계좌 유형 컬러 도트 + 라벨
  - 잔고 (formatKRW compact)
  - 수익률 (+/- 색상)
- 마지막 카드: "계좌 추가 +" → `/accounts` 링크 (점선 테두리, muted)

모크 데이터 5개 계좌 (MOCK_ACCOUNTS).

### 3.4 세금 캘린더 타임라인

`TaxCalendar` 컴포넌트.

- 섹션 제목: "다가오는 일정"
- 각 항목: 세로 타임라인 (왼쪽 점 + 선)
  - 카테고리 도트 색상: deadline=destructive, reminder=warning, info=primary
  - 제목 + 날짜 텍스트
  - D-day 배지 (D-23 등)
- `TaxEvent` 타입 활용

모크 이벤트:
```typescript
{ title: "해외주식 양도세 신고", date: "2026-05-31", category: "deadline", dDay: 54 }
{ title: "종합소득세 신고", date: "2026-05-31", category: "deadline", dDay: 54 }
{ title: "ISA 만기 도래", date: "2026-05-22", category: "reminder", dDay: 45 }
{ title: "연금저축 납입 마감", date: "2026-12-31", category: "info", dDay: 268 }
```

### 3.5 빠른 계산

기존 `QuickActionList` 그대로 유지.

---

## 4. TaxScoreCard — 절세 스코어 세부 카드

### `src/features/dashboard/components/TaxScoreCard.tsx`

서버 컴포넌트 (정적 모크 데이터).

**구조:**
- 상단: ScoreGauge (md) + 점수 + 구간 라벨
- 하단: 카테고리별 수평 프로그레스 바

**점수 구간 (ScoreGauge 수정):**
- 0~40: 위험 (destructive, 라벨 "위험")
- 41~70: 보통 (warning, 라벨 "보통")
- 71~100: 최적 (success, 라벨 "최적")

기존 ScoreGauge의 `getScoreColor`와 `getScoreLabel`을 이 구간에 맞게 수정:
```typescript
function getScoreColor(score: number): string {
  if (score >= 71) return "text-success";
  if (score >= 41) return "text-warning";
  return "text-destructive";
}

function getScoreLabel(score: number): string {
  if (score >= 71) return "최적";
  if (score >= 41) return "보통";
  return "위험";
}
```

**카테고리별 프로그레스 바:**
- 각 행: 라벨 (text-sm) + 점수/최대 (text-xs) + 수평 바
- 바: div 기반, 배경 bg-muted, 채움 bg-primary (percentage width)
- `TaxSavingsScore.breakdown` 데이터 사용

모크 데이터:
```typescript
{
  total: 68,
  breakdown: [
    { category: "pension", label: "연금저축 납입률", score: 80, maxScore: 100, suggestion: "한도까지 120만원 남음" },
    { category: "irp", label: "IRP 활용", score: 60, maxScore: 100, suggestion: "IRP 추가 납입 고려" },
    { category: "isa", label: "ISA 활용", score: 45, maxScore: 100, suggestion: "ISA 개설을 추천합니다" },
    { category: "overseas", label: "해외주식 신고", score: 90, maxScore: 100 },
    { category: "financial", label: "금소종 관리", score: 70, maxScore: 100 },
  ]
}
```

---

## 5. 모크 데이터

### `src/lib/mock-data.ts`

대시보드에서 사용할 정적 데이터 한 곳에 모음.

```typescript
import { Account, AccountType } from "@/types/account";
import { TaxSavingsScore, TaxEvent } from "@/types/common";

export const MOCK_ACCOUNTS: Account[] = [ /* 5개 */ ];
export const MOCK_TAX_SCORE: TaxSavingsScore = { /* 위 데이터 */ };
export const MOCK_TAX_EVENTS: TaxEvent[] = [ /* 4개 */ ];
export const MOCK_TODOS = [ /* 3개 */ ];
```

나중에 API 연동 시 이 파일만 교체하면 됨.

---

## 6. 파일 변경 매트릭스

| 파일 | 작업 | 크기 |
|------|------|------|
| `src/components/layout/ThemeProvider.tsx` | 신규 | 중 |
| `src/app/layout.tsx` | ThemeProvider 래핑 + FOUC 방지 | 소 |
| `src/features/dashboard/components/HomeHeader.tsx` | 신규 | 소 |
| `src/features/dashboard/components/TaxScoreCard.tsx` | 신규 | 중 |
| `src/features/dashboard/components/AccountCarousel.tsx` | 신규 | 중 |
| `src/features/dashboard/components/TaxCalendar.tsx` | 신규 | 중 |
| `src/features/dashboard/components/TodoCard.tsx` | 신규 | 소 |
| `src/features/dashboard/index.ts` | export 추가 | 소 |
| `src/lib/mock-data.ts` | 신규 | 중 |
| `src/app/page.tsx` | 대시보드 리디자인 | 대 |
| `src/components/ui/ScoreGauge.tsx` | 점수 구간 조정 | 소 |

---

## 7. 제외 사항

- 계좌 페이지 구현 — 별도 스코프
- 전략/마이페이지 구현 — 별도 스코프
- 실제 API 연동 — Phase 2
- 알림 기능 — UI만 (아이콘 배치)
- 온보딩 / 로그인 — Phase 2
