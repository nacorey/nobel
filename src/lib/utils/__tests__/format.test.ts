import { fmtMan } from "../format";

describe("fmtMan", () => {
  test.each([
    [0, "0만원"],
    [100, "100만원"],
    [1_234, "1,234만원"],
    [10_000, "1억원"],
    [12_345, "1억 2,345만원"],
    [20_000, "2억원"],
    [100_500, "10억 500만원"],
  ])("fmtMan(%d) → %s", (input, expected) => {
    expect(fmtMan(input)).toBe(expected);
  });

  test("rounds to nearest integer", () => {
    expect(fmtMan(99.7)).toBe("100만원");
    expect(fmtMan(99.2)).toBe("99만원");
  });
});
