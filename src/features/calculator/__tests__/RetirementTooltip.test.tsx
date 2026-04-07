import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import RetirementTaxCalculator from "../RetirementTaxCalculator";

describe("InfoTip 툴팁 — 호버 시 노출 구조 검증", () => {
  beforeEach(() => {
    render(<RetirementTaxCalculator />);
  });

  test("퇴직급여 필드에 ? 툴팁 배지가 표시됨", () => {
    const badges = screen.getAllByText("?");
    expect(badges.length).toBeGreaterThanOrEqual(2); // 퇴직급여, 근속연수
  });

  test("툴팁 텍스트가 DOM에 존재함 (CSS로 숨겨진 상태)", () => {
    expect(
      screen.getByText(/퇴직 시 수령하는 총 퇴직급여 금액/)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/동일 사업장에서 근무한 총 기간/)
    ).toBeInTheDocument();
  });

  test("툴팁이 초기에는 invisible 상태", () => {
    const tooltipText = screen.getByText(/퇴직 시 수령하는 총 퇴직급여 금액/);
    expect(tooltipText).toHaveClass("invisible");
    expect(tooltipText).toHaveClass("opacity-0");
  });

  test("툴팁에 group-hover 활성화 클래스가 설정되어 있음", () => {
    const tooltipText = screen.getByText(/퇴직 시 수령하는 총 퇴직급여 금액/);
    expect(tooltipText.className).toContain("group-hover:opacity-100");
    expect(tooltipText.className).toContain("group-hover:visible");
  });

  test("계산 과정 아코디언의 InfoTip 툴팁도 존재", async () => {
    const user = userEvent.setup();
    const toggleButton = screen.getByText("계산 과정 상세 보기");
    await user.click(toggleButton);

    // 4개의 용어 툴팁 확인 (근속연수공제, 환산급여, 환산급여공제, 과세표준)
    expect(screen.getByText(/근속연수에 따라 퇴직소득금액에서/)).toBeInTheDocument();
    expect(screen.getByText(/퇴직소득을 연간 단위로 환산/)).toBeInTheDocument();
    expect(screen.getByText(/환산급여에서 추가로 공제되는/)).toBeInTheDocument();
    expect(screen.getByText(/실제 세율이 적용되는 기준 금액/)).toBeInTheDocument();
  });
});
