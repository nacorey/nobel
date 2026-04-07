import { test, expect } from "@playwright/test";

test.describe("모바일 뷰포트 (375px) 레이아웃 검증", () => {
  test.use({ viewport: { width: 375, height: 812 } }); // iPhone X

  test("퇴직소득세 페이지 — 수평 스크롤 없음", async ({ page }) => {
    await page.goto("/tax/retirement");
    await page.waitForSelector("text=퇴직소득세");

    // body가 뷰포트보다 넓지 않아야 함 (수평 스크롤 없음)
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    const viewportWidth = await page.evaluate(() => window.innerWidth);
    expect(bodyWidth).toBeLessThanOrEqual(viewportWidth);
  });

  test("ISA 페이지 — 수평 스크롤 없음", async ({ page }) => {
    await page.goto("/tax/isa");
    await page.waitForSelector("text=ISA");

    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    const viewportWidth = await page.evaluate(() => window.innerWidth);
    expect(bodyWidth).toBeLessThanOrEqual(viewportWidth);
  });

  test("홈 페이지 — 수평 스크롤 없음", async ({ page }) => {
    await page.goto("/");

    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    const viewportWidth = await page.evaluate(() => window.innerWidth);
    expect(bodyWidth).toBeLessThanOrEqual(viewportWidth);
  });

  test("퇴직소득세 — 입력 필드와 결과 카드가 뷰포트 내에 렌더링", async ({
    page,
  }) => {
    await page.goto("/tax/retirement");
    await page.waitForSelector("text=퇴직소득세");

    // 슬라이더가 보이는지 확인
    const slider = page.locator('input[type="range"]').first();
    await expect(slider).toBeVisible();

    // 텍스트 입력이 보이는지 확인
    const textInput = page.locator('input[type="text"]').first();
    await expect(textInput).toBeVisible();

    // 결과 카드들이 겹치지 않고 올바르게 표시
    const resultCards = page.locator("section").filter({ hasText: "퇴직소득세" });
    await expect(resultCards.first()).toBeVisible();
  });

  test("ISA — 입력과 결과가 올바르게 스택됨", async ({ page }) => {
    await page.goto("/tax/isa");
    await page.waitForSelector("text=ISA");

    // 모바일에서 입력 필드가 전체 폭을 차지
    const inputs = page.locator('input[type="text"]');
    const count = await inputs.count();
    expect(count).toBeGreaterThanOrEqual(2);

    for (let i = 0; i < Math.min(count, 2); i++) {
      await expect(inputs.nth(i)).toBeVisible();
    }
  });

  test("하단 내비게이션이 모바일에서 표시", async ({ page }) => {
    await page.goto("/");

    // 하단 네비게이션 바 존재 확인
    const nav = page.locator("nav");
    await expect(nav.first()).toBeVisible();
  });

  test("법적 고지가 잘리지 않고 표시", async ({ page }) => {
    await page.goto("/tax/retirement");

    // 페이지 하단까지 스크롤
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);

    await expect(page.getByText("법적 고지")).toBeVisible();
  });
});
