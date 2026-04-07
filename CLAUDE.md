# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**나의 노벨 재단 (My Nobel Foundation)** — AI-powered tax optimization and investment account management platform for Korean individual investors. Manages pension savings, IRP, ISA, overseas stock accounts, and general accounts in a unified dashboard with tax calculators and optimization recommendations.

Product requirements are defined in `my_nobel_prd_v1.1.md`.

## Commands

```bash
pnpm dev          # Dev server (http://localhost:3000)
pnpm build        # Production build
pnpm start        # Start production server
pnpm lint         # ESLint
```

## Tech Stack

- **Framework:** Next.js 14 (App Router) + TypeScript
- **Styling:** Tailwind CSS 3 with CSS custom properties for theming
- **Package Manager:** pnpm

## Architecture

```
src/
  app/              # Next.js App Router pages
  components/       # Shared UI (ui/, layout/)
  features/         # Feature modules (calculator, dashboard, strategy)
  lib/              # Pure logic — tax-engine/, utils/
  types/            # TypeScript type definitions
```

**Routing:** 5-tab bottom nav (홈 `/` / 계좌 `/accounts` / 세금 `/tax` / 전략 `/strategy` / 마이 `/mypage`). Calculator detail pages at `/tax/{pension,isa,overseas,retirement}`.

**Tax Engine** (`src/lib/tax-engine/`): Pure functions with zero side effects, imported by client components. All formulas follow PRD Appendix A exactly — income tax brackets, service year deductions, converted salary deductions are defined in `constants.ts`.

**Design Tokens:** CSS variables in `globals.css` (light/dark), extended through `tailwind.config.ts` as `nobel-navy`, `nobel-blue`, `nobel-gold`. Dark mode via Tailwind `class` strategy.

**Component Pattern:** Server components by default. Interactive components (`SliderInput`, `Accordion`, calculators) use `'use client'`. Feature modules re-export via barrel `index.ts`.

## Domain: Korean Tax Calculation

5 calculators with precise PRD formulas:

1. **Pension/IRP** — credit rates 16.5%/13.2% based on 5,500만원 salary threshold; limits 600만/900만원
2. **ISA** — profit/loss netting, tax-free 200만/400만원, 9.9% separate tax
3. **Overseas stocks** — 22% (20% + 2% local) with 250만원 deduction
4. **Retirement income** — 6-step: income → service year deduction → converted salary → salary deduction → tax base → final tax; IRP pension 30-40% reduction
5. **Financial income** — 2,000만원 comprehensive taxation threshold

## Key UX Rules

- All calculator screens must show `LegalDisclaimer` component
- All numeric inputs use `SliderInput` (slider + direct input dual-mode)
- Action-oriented banners on results (e.g., "IRP 연금으로 받으면 OOO만원을 더 아낄 수 있습니다")
- Progressive disclosure: `Accordion` for tax term explanations, `?` tooltips
- Mobile-first layout: `max-w-lg mx-auto`, bottom nav with safe area
