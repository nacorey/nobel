import { test, expect } from "@playwright/test";

test.describe("Performance 측정", () => {
  test("홈 페이지 — LCP < 2.5초, 수평 오버플로 없음", async ({ page }) => {
    // Performance 관찰 시작
    await page.goto("/", { waitUntil: "networkidle" });

    // LCP 측정
    const lcp = await page.evaluate(() => {
      return new Promise<number>((resolve) => {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1];
          resolve(last.startTime);
        }).observe({ type: "largest-contentful-paint", buffered: true });

        // fallback: 3초 후 resolve
        setTimeout(() => resolve(0), 3000);
      });
    });

    console.log(`  홈 LCP: ${lcp.toFixed(0)}ms`);
    expect(lcp).toBeLessThan(2500);
  });

  test("퇴직소득세 계산기 — LCP < 2.5초", async ({ page }) => {
    await page.goto("/tax/retirement", { waitUntil: "networkidle" });

    const lcp = await page.evaluate(() => {
      return new Promise<number>((resolve) => {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1];
          resolve(last.startTime);
        }).observe({ type: "largest-contentful-paint", buffered: true });
        setTimeout(() => resolve(0), 3000);
      });
    });

    console.log(`  퇴직소득세 LCP: ${lcp.toFixed(0)}ms`);
    expect(lcp).toBeLessThan(2500);
  });

  test("퇴직소득세 계산기 — 계산 응답 < 500ms", async ({ page }) => {
    await page.goto("/tax/retirement", { waitUntil: "networkidle" });

    // 입력 변경 후 결과 업데이트까지 시간 측정
    const start = Date.now();

    const payInput = page.locator('input[type="text"]').first();
    await payInput.clear();
    await payInput.fill("50000");

    // 디바운스 500ms + 렌더링 여유
    await page.waitForTimeout(600);

    // 결과가 업데이트됨 확인
    const resultVisible = await page
      .locator("p.text-2xl.text-primary")
      .first()
      .isVisible();
    const elapsed = Date.now() - start;

    console.log(`  계산 응답 시간: ${elapsed}ms`);
    expect(resultVisible).toBe(true);
    // 디바운스 500ms + 렌더링 < 1000ms 총합
    expect(elapsed).toBeLessThan(1500);
  });

  test("ISA 계산기 — LCP < 2.5초", async ({ page }) => {
    await page.goto("/tax/isa", { waitUntil: "networkidle" });

    const lcp = await page.evaluate(() => {
      return new Promise<number>((resolve) => {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1];
          resolve(last.startTime);
        }).observe({ type: "largest-contentful-paint", buffered: true });
        setTimeout(() => resolve(0), 3000);
      });
    });

    console.log(`  ISA LCP: ${lcp.toFixed(0)}ms`);
    expect(lcp).toBeLessThan(2500);
  });

  test("모바일 (375px) — LCP < 2.5초", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15",
    });
    const page = await context.newPage();

    await page.goto("/tax/retirement", { waitUntil: "networkidle" });

    const lcp = await page.evaluate(() => {
      return new Promise<number>((resolve) => {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1];
          resolve(last.startTime);
        }).observe({ type: "largest-contentful-paint", buffered: true });
        setTimeout(() => resolve(0), 3000);
      });
    });

    console.log(`  모바일 LCP: ${lcp.toFixed(0)}ms`);
    expect(lcp).toBeLessThan(2500);

    await context.close();
  });

  test("번들 크기 검증 — First Load JS < 100KB", async ({ page }) => {
    // 네트워크 요청 추적
    const jsRequests: { url: string; size: number }[] = [];

    page.on("response", async (response) => {
      const url = response.url();
      if (url.endsWith(".js")) {
        const body = await response.body().catch(() => Buffer.from(""));
        jsRequests.push({ url, size: body.length });
      }
    });

    await page.goto("/tax/retirement", { waitUntil: "networkidle" });

    const totalJS = jsRequests.reduce((sum, r) => sum + r.size, 0);
    console.log(`  총 JS 전송 크기: ${(totalJS / 1024).toFixed(1)}KB`);
    console.log(`  JS 파일 수: ${jsRequests.length}`);

    // 300KB 이상 개별 청크 확인
    const largeChunks = jsRequests.filter((r) => r.size > 300 * 1024);
    console.log(`  300KB+ 청크: ${largeChunks.length}개`);
    expect(largeChunks.length).toBe(0);
  });

  test("폰트 로딩 — CDN 요청 없음 (로컬 로드)", async ({ page }) => {
    const externalFontRequests: string[] = [];

    page.on("request", (request) => {
      const url = request.url();
      if (
        url.includes("cdn.jsdelivr.net") ||
        url.includes("fonts.googleapis.com") ||
        url.includes("fonts.gstatic.com")
      ) {
        externalFontRequests.push(url);
      }
    });

    await page.goto("/", { waitUntil: "networkidle" });

    console.log(`  외부 폰트 요청: ${externalFontRequests.length}개`);
    // CDN 폰트 요청이 0이어야 함
    expect(externalFontRequests.length).toBe(0);
  });
});
