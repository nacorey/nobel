import {
  getServiceYearDeduction,
  getConvertedSalaryDeduction,
  getIncomeTax,
  calcRetirementTax,
} from "../retirement";

// ─────────────────────────────────────────────────────────
// 근속연수공제 — 4구간 전체 검증
// ─────────────────────────────────────────────────────────
describe("getServiceYearDeduction (근속연수공제)", () => {
  // 5년 이하: 100 × 연수
  test.each([
    [1, 100],
    [3, 300],
    [5, 500],
  ])("≤5년: 근속 %d년 → %d만원", (years, expected) => {
    expect(getServiceYearDeduction(years)).toBe(expected);
  });

  // 6~10년: 500 + 200 × (연수-5)
  test.each([
    [6, 700],
    [8, 1100],
    [10, 1500],
  ])("6~10년: 근속 %d년 → %d만원", (years, expected) => {
    expect(getServiceYearDeduction(years)).toBe(expected);
  });

  // 11~20년: 1500 + 250 × (연수-10)
  test.each([
    [11, 1750],
    [15, 2750],
    [20, 4000],
  ])("11~20년: 근속 %d년 → %d만원", (years, expected) => {
    expect(getServiceYearDeduction(years)).toBe(expected);
  });

  // 20년 초과: 4000 + 300 × (연수-20)
  test.each([
    [21, 4300],
    [25, 5500],
    [30, 7000],
  ])("20년 초과: 근속 %d년 → %d만원", (years, expected) => {
    expect(getServiceYearDeduction(years)).toBe(expected);
  });

  // 경계값
  test("0년 → 0", () => {
    expect(getServiceYearDeduction(0)).toBe(0);
  });

  test("음수 → 0", () => {
    expect(getServiceYearDeduction(-3)).toBe(0);
  });

  // 구간 경계 연속성: 5→6, 10→11, 20→21
  test("5년→6년 경계 연속", () => {
    expect(getServiceYearDeduction(5)).toBe(500);
    expect(getServiceYearDeduction(6)).toBe(700); // 500 + 200×1
  });

  test("10년→11년 경계 연속", () => {
    expect(getServiceYearDeduction(10)).toBe(1500);
    expect(getServiceYearDeduction(11)).toBe(1750); // 1500 + 250×1
  });

  test("20년→21년 경계 연속", () => {
    expect(getServiceYearDeduction(20)).toBe(4000);
    expect(getServiceYearDeduction(21)).toBe(4300); // 4000 + 300×1
  });
});

// ─────────────────────────────────────────────────────────
// 환산급여공제 — 5구간 전체 검증
// ─────────────────────────────────────────────────────────
describe("getConvertedSalaryDeduction (환산급여공제)", () => {
  // 800 이하: 전액
  test.each([
    [0, 0],
    [500, 500],
    [800, 800],
  ])("≤800: 환산급여 %d → 공제 %d (전액)", (salary, expected) => {
    expect(getConvertedSalaryDeduction(salary)).toBe(expected);
  });

  // 800~7000: 800 + (x-800) × 0.6
  test.each([
    [3000, 2120], // 800 + 2200×0.6 = 800+1320
    [5000, 3320], // 800 + 4200×0.6 = 800+2520
    [7000, 4520], // 800 + 6200×0.6 = 800+3720
  ])("800~7000: 환산급여 %d → 공제 %d", (salary, expected) => {
    expect(getConvertedSalaryDeduction(salary)).toBeCloseTo(expected);
  });

  // 7000~10000: 4520 + (x-7000) × 0.55
  test.each([
    [8500, 5345], // 4520 + 1500×0.55
    [10000, 6170], // 4520 + 3000×0.55
  ])("7000~10000: 환산급여 %d → 공제 %d", (salary, expected) => {
    expect(getConvertedSalaryDeduction(salary)).toBeCloseTo(expected);
  });

  // 10000~30000: 6170 + (x-10000) × 0.45
  test.each([
    [15000, 8420], // 6170 + 5000×0.45
    [20000, 10670], // 6170 + 10000×0.45
    [30000, 15170], // 6170 + 20000×0.45
  ])("10000~30000: 환산급여 %d → 공제 %d", (salary, expected) => {
    expect(getConvertedSalaryDeduction(salary)).toBeCloseTo(expected);
  });

  // 30000 초과: 15170 + (x-30000) × 0.35
  test.each([
    [40000, 18670], // 15170 + 10000×0.35
    [50000, 22170], // 15170 + 20000×0.35
  ])("30000 초과: 환산급여 %d → 공제 %d", (salary, expected) => {
    expect(getConvertedSalaryDeduction(salary)).toBeCloseTo(expected);
  });

  // 구간 경계 연속성
  test("800 경계: 직전 구간과 다음 구간 값 연속", () => {
    // 800 이하 구간에서 800 → 800
    expect(getConvertedSalaryDeduction(800)).toBe(800);
    // 801에서 다음 구간 공식: 800 + (801-800)×0.6 = 800.6
    expect(getConvertedSalaryDeduction(801)).toBeCloseTo(800.6);
  });

  test("7000 경계 연속", () => {
    expect(getConvertedSalaryDeduction(7000)).toBeCloseTo(4520);
    // 7001: 4520 + 1×0.55 = 4520.55
    expect(getConvertedSalaryDeduction(7001)).toBeCloseTo(4520.55);
  });

  test("10000 경계 연속", () => {
    expect(getConvertedSalaryDeduction(10000)).toBeCloseTo(6170);
    expect(getConvertedSalaryDeduction(10001)).toBeCloseTo(6170.45);
  });

  test("30000 경계 연속", () => {
    expect(getConvertedSalaryDeduction(30000)).toBeCloseTo(15170);
    expect(getConvertedSalaryDeduction(30001)).toBeCloseTo(15170.35);
  });

  test("음수 → 0", () => {
    expect(getConvertedSalaryDeduction(-100)).toBe(0);
  });
});

// ─────────────────────────────────────────────────────────
// 소득세 기본세율 — 8구간 전체 검증
// ─────────────────────────────────────────────────────────
describe("getIncomeTax (소득세 기본세율)", () => {
  test.each([
    // ≤1400: 6%, 누진공제 0
    [0, 0],
    [1000, 60], // 1000 × 0.06
    [1400, 84], // 1400 × 0.06
    // 1400~5000: 15%, 누진공제 126
    [3000, 324], // 3000×0.15 - 126
    [5000, 624], // 5000×0.15 - 126
    // 5000~8800: 24%, 누진공제 576
    [7000, 1104], // 7000×0.24 - 576
    [8800, 1536], // 8800×0.24 - 576
    // 8800~15000: 35%, 누진공제 1544
    [12000, 2656], // 12000×0.35 - 1544
    [15000, 3706], // 15000×0.35 - 1544
    // 15000~30000: 38%, 누진공제 1994
    [20000, 5606], // 20000×0.38 - 1994
    [30000, 9406], // 30000×0.38 - 1994
    // 30000~50000: 40%, 누진공제 2594
    [40000, 13406], // 40000×0.40 - 2594
    [50000, 17406], // 50000×0.40 - 2594
    // 50000~100000: 42%, 누진공제 3594
    [70000, 25806], // 70000×0.42 - 3594
    [100000, 38406], // 100000×0.42 - 3594
    // 100000 초과: 45%, 누진공제 6594
    [150000, 60906], // 150000×0.45 - 6594
    [200000, 83406], // 200000×0.45 - 6594
  ])("과세표준 %d만원 → 세액 %d만원", (taxBase, expected) => {
    expect(getIncomeTax(taxBase)).toBeCloseTo(expected);
  });

  // 구간 경계 연속성 — 누진공제 방식이므로 경계에서 값이 동일해야 함
  test.each([
    [1400], // 6%→15% 경계
    [5000], // 15%→24%
    [8800], // 24%→35%
    [15000], // 35%→38%
    [30000], // 38%→40%
    [50000], // 40%→42%
    [100000], // 42%→45%
  ])("경계값 %d: 양 구간에서 동일한 세액", (boundary) => {
    const fromLower = getIncomeTax(boundary);
    // 아주 약간 큰 값으로 다음 구간 진입
    const fromUpper = getIncomeTax(boundary + 0.001);
    expect(fromUpper).toBeCloseTo(fromLower, 1);
  });

  test("음수 → 0", () => {
    expect(getIncomeTax(-1000)).toBe(0);
  });
});

// ─────────────────────────────────────────────────────────
// calcRetirementTax — 6단계 통합 검증
// ─────────────────────────────────────────────────────────
describe("calcRetirementTax (6단계 통합)", () => {
  test("퇴직급여 10,000만원 · 근속 10년", () => {
    const r = calcRetirementTax(10000, 10);

    // Step 2: 근속연수공제 = 500 + 200×5 = 1500
    expect(r.deduct1).toBe(1500);
    // Step 3: 환산급여 = (10000-1500)/10×12 = 10200
    expect(r.envSalary).toBeCloseTo(10200);
    // Step 4: 환산급여공제 = 6170 + (10200-10000)×0.45 = 6260
    expect(r.deduct2).toBeCloseTo(6260);
    // 과세표준 = 10200 - 6260 = 3940
    expect(r.taxBase).toBeCloseTo(3940);
    // Step 5: 환산산출세액 = 3940×0.15 - 126 = 465
    expect(r.incomeTax).toBeCloseTo(465);
    // Step 6: 퇴직소득세 = 465/12×10 = 387.5
    expect(r.retirementTax).toBeCloseTo(387.5);
    // 실효세율 = 387.5/10000×100 = 3.875%
    expect(r.effectiveRate).toBeCloseTo(3.875);
  });

  test("퇴직급여 30,000만원 · 근속 20년", () => {
    const r = calcRetirementTax(30000, 20);

    expect(r.deduct1).toBe(4000);
    // (30000-4000)/20×12 = 15600
    expect(r.envSalary).toBeCloseTo(15600);
    // 6170 + (15600-10000)×0.45 = 6170+2520 = 8690
    expect(r.deduct2).toBeCloseTo(8690);
    // 15600-8690 = 6910
    expect(r.taxBase).toBeCloseTo(6910);
    // 6910×0.24 - 576 = 1658.4 - 576 = 1082.4
    expect(r.incomeTax).toBeCloseTo(1082.4);
    // 1082.4/12×20 = 1804
    expect(r.retirementTax).toBeCloseTo(1804);
    // 1804/30000×100 ≈ 6.013
    expect(r.effectiveRate).toBeCloseTo(6.0133, 2);
  });

  test("퇴직급여 3,000만원 · 근속 5년", () => {
    const r = calcRetirementTax(3000, 5);

    expect(r.deduct1).toBe(500);
    // (3000-500)/5×12 = 6000
    expect(r.envSalary).toBeCloseTo(6000);
    // 800 + (6000-800)×0.6 = 800+3120 = 3920
    expect(r.deduct2).toBeCloseTo(3920);
    // 6000-3920 = 2080
    expect(r.taxBase).toBeCloseTo(2080);
    // 2080×0.15 - 126 = 312-126 = 186
    expect(r.incomeTax).toBeCloseTo(186);
    // 186/12×5 = 77.5
    expect(r.retirementTax).toBeCloseTo(77.5);
    expect(r.effectiveRate).toBeCloseTo(2.5833, 2);
  });

  test("퇴직급여 50,000만원 · 근속 25년", () => {
    const r = calcRetirementTax(50000, 25);

    // 근속연수공제 = 4000 + 300×5 = 5500
    expect(r.deduct1).toBe(5500);
    // (50000-5500)/25×12 = 44500/25×12 = 21360
    expect(r.envSalary).toBeCloseTo(21360);
    // 6170 + (21360-10000)×0.45 = 6170+5112 = 11282
    expect(r.deduct2).toBeCloseTo(11282);
    // 21360-11282 = 10078
    expect(r.taxBase).toBeCloseTo(10078);
    // 10078×0.35 - 1544 = 3527.3-1544 = 1983.3
    expect(r.incomeTax).toBeCloseTo(1983.3);
    // 1983.3/12×25 = 4131.875
    expect(r.retirementTax).toBeCloseTo(4131.875);
  });

  test("퇴직급여 < 근속연수공제 → 세금 0", () => {
    // 300만원, 5년 → 공제=500, 초과분 없음
    const r = calcRetirementTax(300, 5);
    expect(r.deduct1).toBe(500);
    expect(r.envSalary).toBe(0);
    expect(r.deduct2).toBe(0);
    expect(r.taxBase).toBe(0);
    expect(r.incomeTax).toBe(0);
    expect(r.retirementTax).toBe(0);
    expect(r.effectiveRate).toBe(0);
  });

  test("퇴직급여 0 → 전부 0", () => {
    const r = calcRetirementTax(0, 10);
    expect(r.retirementTax).toBe(0);
    expect(r.effectiveRate).toBe(0);
  });

  test("근속연수 0 → 전부 0", () => {
    const r = calcRetirementTax(10000, 0);
    expect(r.retirementTax).toBe(0);
  });

  test("근속연수 소수점 → 내림 적용", () => {
    // 10.7년 → 10년 적용
    const r = calcRetirementTax(10000, 10.7);
    expect(r.deduct1).toBe(1500); // 10년 기준
  });

  test("환산급여가 800 이하 → 과세표준 0", () => {
    const r = calcRetirementTax(510, 5);
    expect(r.deduct1).toBe(500);
    expect(r.envSalary).toBeCloseTo(24);
    expect(r.deduct2).toBeCloseTo(24);
    expect(r.taxBase).toBeCloseTo(0);
    expect(r.retirementTax).toBeCloseTo(0);
  });
});

// ─────────────────────────────────────────────────────────
// 퇴직소득세 매트릭스: 근속 1·5·10·20·30·40년 × 퇴직금 1천·5천·1억·5억
// ─────────────────────────────────────────────────────────
describe("calcRetirementTax — 근속×퇴직금 매트릭스", () => {
  // [retirementPay, yearsWorked, expectedTax]
  // 수작업 검증: 6단계 계산 공식에 따라 산출
  test.each([
    // ── 퇴직금 1,000만원 ──
    [1_000, 1, 42.875],
    [1_000, 5, 4],
    [1_000, 10, 0], // 공제(1500) > 퇴직금
    [1_000, 20, 0],
    [1_000, 30, 0],
    [1_000, 40, 0],

    // ── 퇴직금 5,000만원 ──
    [5_000, 1, 902.1667],
    [5_000, 5, 214.375],
    [5_000, 10, 68],
    [5_000, 20, 0], // 환산급여 600 ≤ 800 → 전액공제
    [5_000, 30, 0],
    [5_000, 40, 0],

    // ── 퇴직금 10,000만원 (1억) ──
    [10_000, 1, 2239.75],
    [10_000, 5, 941.875],
    [10_000, 10, 387.5],
    [10_000, 20, 112],
    [10_000, 30, 24],
    [10_000, 40, 0],

    // ── 퇴직금 50,000만원 (5억) ──
    [50_000, 1, 13871.125],
    [50_000, 5, 11198.75],
    [50_000, 10, 8891.6667],
    [50_000, 20, 5307.5],
    [50_000, 30, 3234],
    [50_000, 40, 2045],
  ])(
    "퇴직금 %d만원 · 근속 %d년 → 세금 ≈ %f만원",
    (pay, years, expectedTax) => {
      const r = calcRetirementTax(pay, years);
      expect(r.retirementTax).toBeCloseTo(expectedTax, 1);
    }
  );
});

// ─────────────────────────────────────────────────────────
// 환산급여공제 구간 경계 정밀 테스트 (800·7000·10000·30000)
// ─────────────────────────────────────────────────────────
describe("getConvertedSalaryDeduction — 구간 경계 정밀", () => {
  test.each([
    // 경계값 정확히 위
    [800, 800],
    [7_000, 4520],
    [10_000, 6170],
    [30_000, 15170],
  ])("경계값 %d → 공제 %d", (salary, expected) => {
    expect(getConvertedSalaryDeduction(salary)).toBeCloseTo(expected);
  });

  test.each([
    // 경계값 +1 (다음 구간 진입)
    [801, 800.6],
    [7_001, 4520.55],
    [10_001, 6170.45],
    [30_001, 15170.35],
  ])("경계값+1: %d → 공제 %d", (salary, expected) => {
    expect(getConvertedSalaryDeduction(salary)).toBeCloseTo(expected, 1);
  });

  test.each([
    // 경계값 −1 (직전 구간)
    [799, 799],
    [6_999, 4519.4],
    [9_999, 6169.45],
    [29_999, 15169.55],
  ])("경계값−1: %d → 공제 %d", (salary, expected) => {
    expect(getConvertedSalaryDeduction(salary)).toBeCloseTo(expected, 1);
  });
});

// ─────────────────────────────────────────────────────────
// 음수 / 0 / 이상값 방어 처리
// ─────────────────────────────────────────────────────────
describe("calcRetirementTax — 방어 처리 (음수·0·이상값)", () => {
  test("퇴직급여 음수 → 전부 0", () => {
    const r = calcRetirementTax(-5000, 10);
    expect(r.retirementTax).toBe(0);
    expect(r.effectiveRate).toBe(0);
  });

  test("근속연수 음수 → 전부 0", () => {
    const r = calcRetirementTax(10000, -5);
    expect(r.retirementTax).toBe(0);
  });

  test("퇴직급여 0, 근속연수 0 → 전부 0", () => {
    const r = calcRetirementTax(0, 0);
    expect(r.retirementTax).toBe(0);
    expect(r.effectiveRate).toBe(0);
  });

  test("퇴직급여 매우 큰 값 (100억)", () => {
    const r = calcRetirementTax(1_000_000, 30);
    expect(r.retirementTax).toBeGreaterThan(0);
    expect(r.effectiveRate).toBeGreaterThan(0);
    expect(r.effectiveRate).toBeLessThan(45); // 최고세율 이하
  });

  test("근속연수 소수점 0.5 → 내림 0 → 전부 0", () => {
    const r = calcRetirementTax(10000, 0.5);
    expect(r.retirementTax).toBe(0);
  });

  test("getServiceYearDeduction 음수 → 0", () => {
    expect(getServiceYearDeduction(-10)).toBe(0);
  });

  test("getConvertedSalaryDeduction 음수 → 0", () => {
    expect(getConvertedSalaryDeduction(-500)).toBe(0);
  });

  test("getIncomeTax 음수 → 0", () => {
    expect(getIncomeTax(-1000)).toBe(0);
  });
});
