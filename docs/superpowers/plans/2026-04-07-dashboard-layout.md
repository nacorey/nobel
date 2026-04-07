# 홈 대시보드 & 글로벌 레이아웃 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement dark mode toggle, redesign the home dashboard with hero section, account carousel, tax calendar timeline, and detailed tax score card.

**Architecture:** Add a ThemeProvider (React Context + localStorage) to manage dark mode. Create dashboard-specific components (HomeHeader, TaxScoreCard, AccountCarousel, TaxCalendar, TodoCard) that consume mock data from a centralized mock-data module. Redesign the home page to compose these components in the PRD-specified order.

**Tech Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, React Context API, localStorage.

---

### Task 1: Mock data module

**Files:**
- Create: `src/lib/mock-data.ts`

- [ ] **Step 1: Create mock data file**

Create `src/lib/mock-data.ts`:

```typescript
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
```

- [ ] **Step 2: Verify build**

Run: `pnpm build 2>&1 | tail -5`
Expected: Build succeeds

- [ ] **Step 3: Commit**

```bash
git add src/lib/mock-data.ts
git commit -m "feat: add centralized mock data for dashboard"
```

---

### Task 2: ThemeProvider — dark mode management

**Files:**
- Create: `src/components/layout/ThemeProvider.tsx`
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Create ThemeProvider**

Create `src/components/layout/ThemeProvider.tsx`:

```tsx
"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

export default function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const stored = localStorage.getItem("theme") as Theme | null;
    if (stored) {
      setTheme(stored);
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      setTheme("dark");
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
```

- [ ] **Step 2: Modify layout.tsx**

Replace the entire contents of `src/app/layout.tsx`:

```tsx
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import ThemeProvider from "@/components/layout/ThemeProvider";
import BottomNav from "@/components/layout/BottomNav";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: {
    default: "나의 노벨 재단 | My Nobel",
    template: "%s | 나의 노벨 재단",
  },
  description:
    "AI 기반 세금 최적화와 계좌 통합 관리로 개인 투자자의 실질 수익률을 극대화합니다.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFBFC" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1121" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme:dark)').matches))document.documentElement.classList.add('dark')}catch(e){}})()`,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <ThemeProvider>
          <div className="mx-auto min-h-screen max-w-lg pb-20">
            {children}
          </div>
          <BottomNav />
        </ThemeProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Verify build**

Run: `pnpm build 2>&1 | tail -5`
Expected: Build succeeds

- [ ] **Step 4: Commit**

```bash
git add src/components/layout/ThemeProvider.tsx src/app/layout.tsx
git commit -m "feat: add ThemeProvider with dark mode toggle and FOUC prevention"
```

---

### Task 3: HomeHeader component

**Files:**
- Create: `src/features/dashboard/components/HomeHeader.tsx`

- [ ] **Step 1: Create HomeHeader**

Create `src/features/dashboard/components/HomeHeader.tsx`:

```tsx
"use client";

import { useTheme } from "@/components/layout/ThemeProvider";

export default function HomeHeader() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/80 backdrop-blur-md px-4">
      <span className="text-lg font-bold text-primary">노벨</span>
      <div className="flex items-center gap-1">
        {/* 다크모드 토글 */}
        <button
          onClick={toggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-muted transition-colors"
          aria-label={theme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환"}
        >
          {theme === "dark" ? (
            <svg className="h-5 w-5 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
            </svg>
          ) : (
            <svg className="h-5 w-5 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
            </svg>
          )}
        </button>
        {/* 알림 아이콘 */}
        <button
          className="relative flex h-9 w-9 items-center justify-center rounded-lg hover:bg-muted transition-colors"
          aria-label="알림"
        >
          <svg className="h-5 w-5 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
          </svg>
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive" />
        </button>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/features/dashboard/components/HomeHeader.tsx
git commit -m "feat: add HomeHeader with dark mode toggle and notification icon"
```

---

### Task 4: ScoreGauge score range update

**Files:**
- Modify: `src/components/ui/ScoreGauge.tsx`

- [ ] **Step 1: Update score thresholds**

In `src/components/ui/ScoreGauge.tsx`, replace the two functions `getScoreColor` (lines 12-17) and `getScoreLabel` (lines 19-24):

Replace:
```typescript
function getScoreColor(score: number): string {
  if (score >= 80) return "text-success";
  if (score >= 60) return "text-nobel-gold";
  if (score >= 40) return "text-warning";
  return "text-destructive";
}

function getScoreLabel(score: number): string {
  if (score >= 80) return "우수";
  if (score >= 60) return "양호";
  if (score >= 40) return "보통";
  return "개선 필요";
}
```

With:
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

- [ ] **Step 2: Verify build**

Run: `pnpm build 2>&1 | tail -5`
Expected: Build succeeds

- [ ] **Step 3: Commit**

```bash
git add src/components/ui/ScoreGauge.tsx
git commit -m "feat: update ScoreGauge to 3-tier scoring (위험/보통/최적)"
```

---

### Task 5: TaxScoreCard component

**Files:**
- Create: `src/features/dashboard/components/TaxScoreCard.tsx`

- [ ] **Step 1: Create TaxScoreCard**

Create `src/features/dashboard/components/TaxScoreCard.tsx`:

```tsx
import Card from "@/components/ui/Card";
import ScoreGauge from "@/components/ui/ScoreGauge";
import { cn } from "@/lib/utils/format";
import type { TaxSavingsScore } from "@/types/common";

interface TaxScoreCardProps {
  score: TaxSavingsScore;
}

function getBarColor(score: number, max: number): string {
  const pct = (score / max) * 100;
  if (pct >= 71) return "bg-success";
  if (pct >= 41) return "bg-warning";
  return "bg-destructive";
}

export default function TaxScoreCard({ score }: TaxScoreCardProps) {
  return (
    <Card>
      <div className="flex items-center gap-4 mb-5">
        <ScoreGauge score={score.total} size="md" />
        <div className="flex-1">
          <p className="text-sm font-semibold text-foreground">절세 스코어</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            항목별 절세 현황을 확인하세요
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {score.breakdown.map((item) => {
          const pct = Math.round((item.score / item.maxScore) * 100);
          return (
            <div key={item.category}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-foreground">
                  {item.label}
                </span>
                <span className="text-xs text-muted-foreground">
                  {item.score}/{item.maxScore}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-500",
                    getBarColor(item.score, item.maxScore)
                  )}
                  style={{ width: `${pct}%` }}
                />
              </div>
              {item.suggestion && (
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {item.suggestion}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/features/dashboard/components/TaxScoreCard.tsx
git commit -m "feat: add TaxScoreCard with category breakdown progress bars"
```

---

### Task 6: TodoCard component

**Files:**
- Create: `src/features/dashboard/components/TodoCard.tsx`

- [ ] **Step 1: Create TodoCard**

Create `src/features/dashboard/components/TodoCard.tsx`:

```tsx
import Link from "next/link";
import type { TodoItem } from "@/lib/mock-data";

interface TodoCardProps {
  items: TodoItem[];
}

export default function TodoCard({ items }: TodoCardProps) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-foreground mb-3">
        이번 달 할 일
      </h2>
      <div className="space-y-2">
        {items.map((todo, i) => (
          <Link
            key={i}
            href={todo.href}
            className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 hover:bg-muted/50 transition-colors"
          >
            <div
              className={`h-5 w-5 shrink-0 rounded-full border-2 flex items-center justify-center ${
                todo.done
                  ? "border-success bg-success"
                  : "border-border"
              }`}
            >
              {todo.done && (
                <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <span
                className={`text-sm ${
                  todo.done
                    ? "text-muted-foreground line-through"
                    : "text-foreground font-medium"
                }`}
              >
                {todo.label}
              </span>
            </div>
            {todo.dDay != null && !todo.done && (
              <span className="shrink-0 rounded-full bg-warning/10 px-2 py-0.5 text-xs font-medium text-warning">
                D-{todo.dDay}
              </span>
            )}
            <svg
              className="h-4 w-4 shrink-0 text-muted-foreground"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/features/dashboard/components/TodoCard.tsx
git commit -m "feat: add TodoCard with D-day badges and calculator links"
```

---

### Task 7: AccountCarousel component

**Files:**
- Create: `src/features/dashboard/components/AccountCarousel.tsx`

- [ ] **Step 1: Create AccountCarousel**

Create `src/features/dashboard/components/AccountCarousel.tsx`:

```tsx
import Link from "next/link";
import { formatKRW, formatPercent } from "@/lib/utils/format";
import { ACCOUNT_TYPE_LABELS } from "@/types/account";
import type { Account } from "@/types/account";

interface AccountCarouselProps {
  accounts: Account[];
}

const TYPE_COLORS: Record<string, string> = {
  PENSION_SAVINGS: "bg-primary",
  IRP: "bg-secondary",
  ISA: "bg-success",
  OVERSEAS_STOCK: "bg-warning",
  DOMESTIC_STOCK: "bg-accent",
  GENERAL: "bg-muted-foreground",
};

export default function AccountCarousel({ accounts }: AccountCarouselProps) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-foreground mb-3">내 계좌</h2>
      <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 scrollbar-hide">
        {accounts.map((acc) => {
          const isPositive = acc.returnRate >= 0;
          return (
            <div
              key={acc.id}
              className="min-w-[160px] shrink-0 snap-start rounded-2xl border border-border bg-card p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    TYPE_COLORS[acc.type] || "bg-muted-foreground"
                  }`}
                />
                <span className="text-xs text-muted-foreground">
                  {ACCOUNT_TYPE_LABELS[acc.type]}
                </span>
              </div>
              <p className="text-sm font-semibold text-foreground truncate">
                {acc.name}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {acc.provider}
              </p>
              <p className="text-base font-bold text-foreground mt-2">
                {formatKRW(acc.balance, true)}
              </p>
              <span
                className={`text-xs font-medium ${
                  isPositive ? "text-success" : "text-destructive"
                }`}
              >
                {isPositive ? "+" : ""}
                {formatPercent(acc.returnRate)}
              </span>
            </div>
          );
        })}

        {/* 계좌 추가 카드 */}
        <Link
          href="/accounts"
          className="min-w-[160px] shrink-0 snap-start flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border p-4 hover:border-primary/40 hover:bg-muted/30 transition-colors"
        >
          <svg
            className="h-8 w-8 text-muted-foreground mb-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          <span className="text-xs text-muted-foreground">계좌 추가</span>
        </Link>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/features/dashboard/components/AccountCarousel.tsx
git commit -m "feat: add AccountCarousel with horizontal scroll and add-account card"
```

---

### Task 8: TaxCalendar component

**Files:**
- Create: `src/features/dashboard/components/TaxCalendar.tsx`

- [ ] **Step 1: Create TaxCalendar**

Create `src/features/dashboard/components/TaxCalendar.tsx`:

```tsx
import type { TaxEvent } from "@/types/common";

interface TaxCalendarProps {
  events: TaxEvent[];
}

const CATEGORY_COLORS: Record<string, { dot: string; badge: string }> = {
  deadline: { dot: "bg-destructive", badge: "bg-destructive/10 text-destructive" },
  reminder: { dot: "bg-warning", badge: "bg-warning/10 text-warning" },
  info: { dot: "bg-primary", badge: "bg-primary/10 text-primary" },
};

function getDDay(dateStr: string): number {
  const target = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

export default function TaxCalendar({ events }: TaxCalendarProps) {
  const sorted = [...events].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  return (
    <div>
      <h2 className="text-sm font-semibold text-foreground mb-3">
        다가오는 일정
      </h2>
      <div className="space-y-0">
        {sorted.map((ev, i) => {
          const colors = CATEGORY_COLORS[ev.category] || CATEGORY_COLORS.info;
          const dDay = getDDay(ev.date);
          const isLast = i === sorted.length - 1;

          return (
            <div key={ev.id} className="flex gap-3">
              {/* 타임라인 도트 + 선 */}
              <div className="flex flex-col items-center">
                <div className={`h-3 w-3 rounded-full shrink-0 mt-1 ${colors.dot}`} />
                {!isLast && <div className="w-px flex-1 bg-border my-1" />}
              </div>

              {/* 내용 */}
              <div className={`flex-1 pb-4 ${isLast ? "" : ""}`}>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-foreground">
                    {ev.title}
                  </p>
                  {dDay > 0 && (
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${colors.badge}`}
                    >
                      D-{dDay}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {formatDate(ev.date)} · {ev.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/features/dashboard/components/TaxCalendar.tsx
git commit -m "feat: add TaxCalendar timeline with D-day badges"
```

---

### Task 9: Update barrel exports

**Files:**
- Modify: `src/features/dashboard/index.ts`

- [ ] **Step 1: Update exports**

Replace the entire contents of `src/features/dashboard/index.ts`:

```typescript
export { default as AssetSummaryCard } from "./components/AssetSummaryCard";
export { default as QuickActionList } from "./components/QuickActionList";
export { default as HomeHeader } from "./components/HomeHeader";
export { default as TaxScoreCard } from "./components/TaxScoreCard";
export { default as AccountCarousel } from "./components/AccountCarousel";
export { default as TaxCalendar } from "./components/TaxCalendar";
export { default as TodoCard } from "./components/TodoCard";
```

- [ ] **Step 2: Commit**

```bash
git add src/features/dashboard/index.ts
git commit -m "feat: add new dashboard component barrel exports"
```

---

### Task 10: Home page redesign

**Files:**
- Modify: `src/app/page.tsx` (full rewrite)

- [ ] **Step 1: Rewrite home page**

Replace the entire contents of `src/app/page.tsx`:

```tsx
import Card from "@/components/ui/Card";
import ScoreGauge from "@/components/ui/ScoreGauge";
import { formatKRW, formatPercent } from "@/lib/utils/format";
import {
  HomeHeader,
  TaxScoreCard,
  AccountCarousel,
  TaxCalendar,
  TodoCard,
  QuickActionList,
} from "@/features/dashboard";
import {
  MOCK_ACCOUNTS,
  MOCK_TAX_SCORE,
  MOCK_TAX_EVENTS,
  MOCK_TODOS,
} from "@/lib/mock-data";

const TOTAL_BALANCE = MOCK_ACCOUNTS.reduce((s, a) => s + a.balance, 0);
const TOTAL_PRINCIPAL = MOCK_ACCOUNTS.reduce((s, a) => s + a.principal, 0);
const TOTAL_RETURN = TOTAL_BALANCE - TOTAL_PRINCIPAL;
const TOTAL_RETURN_RATE =
  TOTAL_PRINCIPAL > 0 ? (TOTAL_RETURN / TOTAL_PRINCIPAL) * 100 : 0;

export default function HomePage() {
  return (
    <>
      <HomeHeader />
      <div className="space-y-6 px-4 pt-4">
        {/* 히어로: 절세 가능액 + 절세 스코어 */}
        <Card className="p-5">
          <div className="grid grid-cols-5 gap-4 items-center">
            <div className="col-span-3">
              <p className="text-xs text-muted-foreground">올해 절세 가능액</p>
              <p className="mt-1 text-3xl font-bold text-success">127만원</p>
              <p className="mt-2 text-xs text-muted-foreground">
                총 자산 {formatKRW(TOTAL_BALANCE, true)} · 수익률{" "}
                <span className={TOTAL_RETURN >= 0 ? "text-success" : "text-destructive"}>
                  {TOTAL_RETURN >= 0 ? "+" : ""}
                  {formatPercent(TOTAL_RETURN_RATE)}
                </span>
              </p>
            </div>
            <div className="col-span-2 flex justify-center">
              <ScoreGauge score={MOCK_TAX_SCORE.total} size="sm" />
            </div>
          </div>
        </Card>

        {/* 이번 달 할 일 */}
        <TodoCard items={MOCK_TODOS} />

        {/* 계좌별 요약 */}
        <AccountCarousel accounts={MOCK_ACCOUNTS} />

        {/* 세금 캘린더 */}
        <TaxCalendar events={MOCK_TAX_EVENTS} />

        {/* 절세 스코어 세부 */}
        <TaxScoreCard score={MOCK_TAX_SCORE} />

        {/* 빠른 계산 */}
        <QuickActionList />
      </div>
    </>
  );
}
```

- [ ] **Step 2: Verify build**

Run: `pnpm build 2>&1 | tail -5`
Expected: Build succeeds

- [ ] **Step 3: Commit**

```bash
git add src/app/page.tsx
git commit -m "feat: redesign home dashboard with hero, carousel, calendar, score card"
```

---

### Task 11: Add scrollbar-hide utility + final verification

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: Add scrollbar-hide utility**

In `src/app/globals.css`, add at the end of the file:

```css
/* ── Scrollbar hide ────────────────────────────── */
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
```

- [ ] **Step 2: Run all tests**

Run: `pnpm jest --verbose`
Expected: All tests pass

- [ ] **Step 3: Run production build**

Run: `pnpm build`
Expected: Build succeeds with all routes

- [ ] **Step 4: Commit**

```bash
git add src/app/globals.css
git commit -m "feat: add scrollbar-hide utility for horizontal scroll containers"
```
