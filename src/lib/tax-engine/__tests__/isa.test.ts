import { calcISATax } from "../isa";

describe("calcISATax (ISA 세금 계산)", () => {
  // ─── 일반형 (비과세 200) ──────────────────────────────

  test("일반형: 수익 1000, 손실 200", () => {
    const r = calcISATax(1000, 200, "general");
    expect(r.netProfit).toBe(800);
    expect(r.taxFreeLimit).toBe(200);
    expect(r.taxableAmount).toBe(600);
    expect(r.tax).toBeCloseTo(600 * 0.099); // 59.4
    expect(r.savedTax).toBeCloseTo(1000 * 0.154 - 59.4); // 94.6
  });

  test("일반형: 순수익이 비과세 한도 이하 → 세금 0", () => {
    const r = calcISATax(300, 200, "general");
    expect(r.netProfit).toBe(100);
    expect(r.taxableAmount).toBe(0);
    expect(r.tax).toBe(0);
    expect(r.savedTax).toBeCloseTo(300 * 0.154); // 46.2
  });

  test("일반형: 순수익 정확히 200 → 세금 0", () => {
    const r = calcISATax(500, 300, "general");
    expect(r.netProfit).toBe(200);
    expect(r.taxableAmount).toBe(0);
    expect(r.tax).toBe(0);
  });

  // ─── 서민형 (비과세 400) ──────────────────────────────

  test("서민형: 수익 500, 손실 100", () => {
    const r = calcISATax(500, 100, "lowincome");
    expect(r.netProfit).toBe(400);
    expect(r.taxFreeLimit).toBe(400);
    expect(r.taxableAmount).toBe(0);
    expect(r.tax).toBe(0);
    expect(r.savedTax).toBeCloseTo(500 * 0.154); // 77
  });

  test("서민형: 순수익이 한도 초과", () => {
    const r = calcISATax(1000, 100, "lowincome");
    expect(r.netProfit).toBe(900);
    expect(r.taxableAmount).toBe(500); // 900-400
    expect(r.tax).toBeCloseTo(500 * 0.099); // 49.5
    expect(r.savedTax).toBeCloseTo(1000 * 0.154 - 49.5); // 104.5
  });

  // ─── 손실이 수익보다 큰 경우 ─────────────────────────

  test("손실 > 수익 → 순수익 0, 세금 0", () => {
    const r = calcISATax(300, 500, "general");
    expect(r.netProfit).toBe(0);
    expect(r.taxableAmount).toBe(0);
    expect(r.tax).toBe(0);
    // 절세액은 일반과세 세금 그대로
    expect(r.savedTax).toBeCloseTo(300 * 0.154); // 46.2
  });

  // ─── 경계값 ──────────────────────────────────────────

  test("수익 0, 손실 0 → 전부 0", () => {
    const r = calcISATax(0, 0, "general");
    expect(r.netProfit).toBe(0);
    expect(r.tax).toBe(0);
    expect(r.savedTax).toBe(0);
  });

  test("큰 금액: 수익 10000, 손실 2000, 일반형", () => {
    const r = calcISATax(10000, 2000, "general");
    expect(r.netProfit).toBe(8000);
    expect(r.taxableAmount).toBe(7800); // 8000-200
    expect(r.tax).toBeCloseTo(7800 * 0.099); // 772.2
    expect(r.savedTax).toBeCloseTo(10000 * 0.154 - 772.2); // 767.8
  });
});
