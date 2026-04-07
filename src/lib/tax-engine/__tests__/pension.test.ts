import { calcPensionCredit } from "../pension";

describe("calcPensionCredit (연금저축·IRP 세액공제)", () => {
  // ─── 세액공제율 판정 ──────────────────────────────────

  test("총급여 5,500 이하 → 16.5%", () => {
    const r = calcPensionCredit(5000, 400, 200);
    expect(r.creditRate).toBe(16.5);
  });

  test("총급여 정확히 5,500 → 16.5%", () => {
    const r = calcPensionCredit(5500, 400, 200);
    expect(r.creditRate).toBe(16.5);
  });

  test("총급여 5,500 초과 → 13.2%", () => {
    const r = calcPensionCredit(5501, 400, 200);
    expect(r.creditRate).toBe(13.2);
  });

  // ─── 한도 적용 ───────────────────────────────────────

  test("연금저축 600 + IRP 300 = 900 (한도 내)", () => {
    const r = calcPensionCredit(5000, 600, 300);
    expect(r.creditAmount).toBeCloseTo(900 * 0.165); // 148.5
    expect(r.maxContrib).toBe(900);
  });

  test("연금저축 700 → 600으로 캡", () => {
    const r = calcPensionCredit(5000, 700, 0);
    // 연금저축 한도 600, IRP 0 → 총 600
    expect(r.creditAmount).toBeCloseTo(600 * 0.165); // 99
  });

  test("연금저축 600 + IRP 500 → IRP 300으로 캡 (합산 900)", () => {
    const r = calcPensionCredit(5000, 600, 500);
    // 연금저축 600 + IRP min(500, 900-600)=300 → 총 900
    expect(r.creditAmount).toBeCloseTo(900 * 0.165); // 148.5
  });

  test("둘 다 한도 초과: 연금 800 + IRP 400", () => {
    const r = calcPensionCredit(7000, 800, 400);
    // 연금 min(800,600)=600, IRP min(400,300)=300 → 900
    expect(r.creditRate).toBe(13.2);
    expect(r.creditAmount).toBeCloseTo(900 * 0.132); // 118.8
  });

  // ─── 기본 계산 검증 ──────────────────────────────────

  test("소액 납입", () => {
    const r = calcPensionCredit(4000, 200, 100);
    // 총 300, 16.5%
    expect(r.creditAmount).toBeCloseTo(300 * 0.165); // 49.5
  });

  test("납입 0 → 공제 0", () => {
    const r = calcPensionCredit(5000, 0, 0);
    expect(r.creditAmount).toBe(0);
  });

  test("음수 납입 → 0 처리", () => {
    const r = calcPensionCredit(5000, -100, -50);
    expect(r.creditAmount).toBe(0);
  });

  test("maxContrib 항상 900", () => {
    expect(calcPensionCredit(3000, 100, 50).maxContrib).toBe(900);
    expect(calcPensionCredit(8000, 600, 300).maxContrib).toBe(900);
  });
});
