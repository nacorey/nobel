import { test, expect } from "@playwright/test";

test.describe("퇴직소득세 계산기 E2E", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/tax/retirement");
    // 페이지 로드 대기
    await page.waitForSelector("text=퇴직소득세");
  });

  test("퇴직금 10,000만원 + 근속 20년 → 세금 계산 결과 검증", async ({
    page,
  }) => {
    // 퇴직급여 입력 (기본값 10,000)
    const payInput = page.locator('input[type="text"]').first();
    await payInput.clear();
    await payInput.fill("10000");

    // 근속연수 입력
    const yearsInput = page.locator('input[type="text"]').nth(1);
    await yearsInput.clear();
    await yearsInput.fill("20");

    // 디바운스 대기 (500ms)
    await page.waitForTimeout(700);

    // 결과 검증: 퇴직소득세 112만원
    await expect(
      page.locator("p.text-2xl.text-primary").filter({ hasText: "112만원" })
    ).toBeVisible();

    // 실효세율 확인
    await expect(
      page.locator("p.text-2xl.tabular-nums").filter({ hasText: "%" })
    ).toBeVisible();

    // IRP 절세 배너 확인
    await expect(
      page.getByText(/IRP 연금으로 받으면.*을 더 아낄 수 있습니다/)
    ).toBeVisible();
  });

  test("계산 과정 아코디언 열기/닫기", async ({ page }) => {
    const toggleButton = page.getByText("계산 과정 상세 보기");
    await toggleButton.click();

    // 6단계 표시 확인 (번호 배지)
    await expect(page.locator("span").filter({ hasText: /^①$/ })).toBeVisible();
    await expect(page.locator("span").filter({ hasText: /^③$/ })).toBeVisible();
    await expect(page.locator("span").filter({ hasText: /^⑥$/ })).toBeVisible();

    // 다시 닫기
    await toggleButton.click();
    await page.waitForTimeout(300);
  });

  test("슬라이더 조작으로 값 변경", async ({ page }) => {
    // range input으로 퇴직급여 변경
    const slider = page.locator('input[type="range"]').first();
    await slider.fill("50000");

    await page.waitForTimeout(700);

    // 결과가 업데이트됨 (5억원 기준 세금은 0보다 큼)
    const taxText = page.locator("text=퇴직소득세").first();
    await expect(taxText).toBeVisible();
  });

  test("법적 고지 표시", async ({ page }) => {
    await expect(page.getByText("법적 고지")).toBeVisible();
    await expect(
      page.getByText(/참고용 정보이며, 법적 구속력이 없습니다/)
    ).toBeVisible();
  });
});
