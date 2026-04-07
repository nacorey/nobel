import { calcOverseasStockTax } from "../overseas-stock";

describe("calcOverseasStockTax (해외주식 양도소득세)", () => {
  // ─── 기본 계산 ───────────────────────────────────────

  test("차익 2000, 차손 500, 수수료 100", () => {
    const r = calcOverseasStockTax(2000, 500, 100);
    expect(r.netGain).toBe(1400);
    expect(r.basicDeduction).toBe(250);
    expect(r.taxBase).toBe(1150);
    expect(r.tax).toBeCloseTo(1150 * 0.22); // 253
    expect(r.effectiveRate).toBeCloseTo((253 / 2000) * 100); // 12.65
  });

  test("차익 500, 차손 0, 수수료 0", () => {
    const r = calcOverseasStockTax(500, 0, 0);
    expect(r.netGain).toBe(500);
    expect(r.basicDeduction).toBe(250);
    expect(r.taxBase).toBe(250);
    expect(r.tax).toBeCloseTo(250 * 0.22); // 55
    expect(r.effectiveRate).toBeCloseTo((55 / 500) * 100); // 11
  });

  // ─── 기본공제 범위 내 → 세금 0 ───────────────────────

  test("순이익이 250 이하 → 세금 0", () => {
    const r = calcOverseasStockTax(300, 100, 0);
    // netGain = 200, < 250
    expect(r.netGain).toBe(200);
    expect(r.basicDeduction).toBe(200); // 실제 공제 = min(200, 250)
    expect(r.taxBase).toBe(0);
    expect(r.tax).toBe(0);
    expect(r.effectiveRate).toBe(0);
  });

  test("순이익이 정확히 250 → 세금 0", () => {
    const r = calcOverseasStockTax(250, 0, 0);
    expect(r.netGain).toBe(250);
    expect(r.basicDeduction).toBe(250);
    expect(r.taxBase).toBe(0);
    expect(r.tax).toBe(0);
  });

  // ─── 손실이 이익보다 큰 경우 ─────────────────────────

  test("차손 > 차익 → 전부 0", () => {
    const r = calcOverseasStockTax(1000, 1500, 0);
    expect(r.netGain).toBe(0);
    expect(r.basicDeduction).toBe(0);
    expect(r.taxBase).toBe(0);
    expect(r.tax).toBe(0);
    expect(r.effectiveRate).toBe(0);
  });

  test("수수료가 남은 이익 초과", () => {
    const r = calcOverseasStockTax(1000, 500, 600);
    // 1000-500-600 = -100 → 0
    expect(r.netGain).toBe(0);
    expect(r.tax).toBe(0);
  });

  // ─── 경계값 ──────────────────────────────────────────

  test("모두 0 → 전부 0", () => {
    const r = calcOverseasStockTax(0, 0, 0);
    expect(r.netGain).toBe(0);
    expect(r.tax).toBe(0);
    expect(r.effectiveRate).toBe(0);
  });

  test("큰 금액: 차익 50000, 차손 10000, 수수료 500", () => {
    const r = calcOverseasStockTax(50000, 10000, 500);
    // netGain = 39500
    expect(r.netGain).toBe(39500);
    expect(r.basicDeduction).toBe(250);
    expect(r.taxBase).toBe(39250);
    expect(r.tax).toBeCloseTo(39250 * 0.22); // 8635
    expect(r.effectiveRate).toBeCloseTo((8635 / 50000) * 100); // 17.27
  });

  // ─── 실효세율 ────────────────────────────────────────

  test("실효세율은 총 차익 대비로 계산", () => {
    // 차익이 있지만 세금 0인 경우
    const r = calcOverseasStockTax(200, 0, 0);
    expect(r.tax).toBe(0);
    expect(r.effectiveRate).toBe(0);
  });

  test("차익 = 0일 때 실효세율 = 0 (0으로 나누기 방지)", () => {
    const r = calcOverseasStockTax(0, 100, 0);
    expect(r.effectiveRate).toBe(0);
  });
});
