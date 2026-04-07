# 나의 노벨 재단 | My Nobel

AI 기반 세금 최적화와 계좌 통합 관리로 개인 투자자의 실질 수익률을 극대화하는 플랫폼입니다.

## 주요 기능

- **퇴직소득세 계산기** — 6단계 정밀 계산, IRP 연금전환 절세 비교
- **연금저축/IRP 세액공제** — 공제율 16.5%/13.2% 자동 판별
- **ISA 손익통산** — 9.9% 분리과세 vs 15.4% 일반과세 비교
- **해외주식 양도소득세** — 250만원 기본공제, 22% 세율 적용
- **금융소득종합과세** — 2,000만원 기준 게이지, 초과 시 추가세 예측

## 기술 스택

| 영역 | 기술 |
|---|---|
| Framework | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS 3 + CSS Custom Properties |
| Font | Pretendard (next/font/local) |
| Testing | Jest 30 + React Testing Library + Playwright |
| Deploy | Vercel (서울 리전 icn1) |
| Package Manager | pnpm |

## 로컬 실행

```bash
# 의존성 설치
pnpm install

# 개발 서버 (http://localhost:3000)
pnpm dev

# 프로덕션 빌드 & 실행
pnpm build && pnpm start
```

## 테스트

```bash
# 단위 + 컴포넌트 테스트
pnpm test

# 커버리지 리포트
pnpm test:coverage

# E2E 테스트 (Playwright)
npx playwright install chromium
pnpm test:e2e
```

## 폴더 구조

```
src/
├── app/                  # Next.js App Router 페이지
│   ├── layout.tsx        # 루트 레이아웃 (폰트, 테마)
│   ├── globals.css       # 디자인 토큰, 다크모드
│   ├── page.tsx          # 홈 대시보드
│   └── tax/              # 세금 계산기 라우트
│       ├── page.tsx      # 계산기 허브
│       ├── retirement/   # 퇴직소득세
│       ├── pension/      # 연금저축/IRP
│       ├── isa/          # ISA
│       ├── overseas/     # 해외주식
│       └── financial-income/ # 금융소득종합과세
├── components/           # 공유 UI 컴포넌트
│   ├── ui/               # SliderInput, Accordion, Badge 등
│   └── layout/           # Header, BottomNav, ThemeProvider
├── features/             # 기능 모듈
│   ├── calculator/       # 세금 계산기 컴포넌트
│   ├── dashboard/        # 홈 대시보드 컴포넌트
│   └── strategy/         # 전략 추천
├── lib/                  # 순수 로직
│   ├── tax-engine/       # 세금 계산 엔진 (순수 함수)
│   ├── hooks/            # 공유 React 훅 (useDebounce)
│   └── utils/            # 포매터, 유틸리티
└── types/                # TypeScript 타입 정의
```

## 환경변수

| 변수 | 설명 | 필수 |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | 서비스 URL | Phase 1 |
| `DATABASE_URL` | 데이터베이스 연결 문자열 | Phase 2 |
| `OPENAI_API_KEY` | AI 추천 기능 API 키 | Phase 2 |

- `.env.local` — 로컬 개발용 (gitignore 대상)
- `.env.production` — 프로덕션 기본값 (실제 값은 Vercel 대시보드에서 설정)

## CI/CD

- **PR 생성 시**: Lint → Type-check → Test → Build 자동 실행
- **main 머지 시**: Vercel 자동 배포 (서울 리전)
- **E2E 테스트**: CI에서 Playwright + Chromium 자동 실행

## 라이선스

Private
