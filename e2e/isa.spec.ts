import { test, expect } from "@playwright/test";

test.describe("ISA 계산기 E2E — 손익통산 시나리오", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/tax/isa");
    await page.waitForSelector("text=ISA");
  });

  test("수익 1,000만원 + 손실 200만원 → 일반형 세금 계산", async ({
    page,
  }) => {
    // 총 수익 입력
    const profitInput = page.locator('input[type="text"]').first();
    await profitInput.clear();
    await profitInput.fill("1000");

    // 총 손실 입력
    const lossInput = page.locator('input[type="text"]').nth(1);
    await lossInput.clear();
    await lossInput.fill("200");

    await page.waitForTimeout(700);

    // 손익통산 순수익: 800만원
    await expect(page.getByText("800만원")).toBeVisible();

    // ISA 절세 효과 배너
    await expect(page.getByText(/ISA로/)).toBeVisible();
  });

  test("수익 0 → 과세 대상 없음 메시지", async ({ page }) => {
    const profitInput = page.locator('input[type="text"]').first();
    await profitInput.clear();
    await profitInput.fill("0");

    const lossInput = page.locator('input[type="text"]').nth(1);
    await lossInput.clear();
    await lossInput.fill("0");

    await page.waitForTimeout(300);

    // 순수익이 없어 과세 대상이 아닙니다
    await expect(page.getByText(/과세 대상이 아닙니다/)).toBeVisible();
  });

  test("서민형 ISA 전환 → 비과세 한도 400만원 적용", async ({ page }) => {
    const profitInput = page.locator('input[type="text"]').first();
    await profitInput.clear();
    await profitInput.fill("1000");

    const lossInput = page.locator('input[type="text"]').nth(1);
    await lossInput.clear();
    await lossInput.fill("0");

    // 서민형 체크박스 클릭
    const checkbox = page.locator('input[type="checkbox"]');
    await checkbox.check();

    await page.waitForTimeout(700);

    // 비과세 한도 400만원 (ResultBox에서 표시)
    await expect(
      page.locator("p").filter({ hasText: /^400만원$/ })
    ).toBeVisible();
  });

  test("아코디언: 손익통산이란? 열기/닫기", async ({ page }) => {
    const accordionButton = page.getByText("손익통산이란?");
    await accordionButton.click();

    // 내용 표시 확인
    await expect(
      page.locator(".grid-rows-\\[1fr\\]")
    ).toBeVisible();

    // 닫기
    await accordionButton.click();
  });
});
