import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import Accordion from "../Accordion";

const ITEMS = [
  { title: "손익통산이란?", content: "손익통산 설명 텍스트입니다." },
  { title: "9.9% 분리과세란?", content: "분리과세 상세 설명입니다." },
  { title: "비과세 한도란?", content: "비과세 한도 안내문입니다." },
];

function setup() {
  const user = userEvent.setup();
  const result = render(<Accordion items={ITEMS} />);
  return { user, ...result };
}

describe("Accordion — 열기/닫기 동작", () => {
  test("초기 상태: 모든 항목 제목이 표시됨", () => {
    setup();
    for (const item of ITEMS) {
      expect(screen.getByText(item.title)).toBeInTheDocument();
    }
  });

  test("초기 상태: 모든 본문이 숨겨져 있음 (opacity-0)", () => {
    setup();
    // 본문 텍스트는 DOM에 있지만 grid-rows-[0fr]로 숨겨진 상태
    for (const item of ITEMS) {
      const content = screen.getByText(item.content as string);
      // 숨겨진 상태의 wrapper에 opacity-0 클래스가 있는지 확인
      const wrapper = content.closest(".grid");
      expect(wrapper).toHaveClass("opacity-0");
    }
  });

  test("첫 번째 항목 클릭 → 해당 본문 표시", async () => {
    const { user } = setup();
    await user.click(screen.getByText("손익통산이란?"));

    const content = screen.getByText("손익통산 설명 텍스트입니다.");
    const wrapper = content.closest(".grid");
    expect(wrapper).toHaveClass("opacity-100");
    expect(wrapper).toHaveClass("grid-rows-[1fr]");
  });

  test("같은 항목 재클릭 → 본문 닫힘", async () => {
    const { user } = setup();
    const button = screen.getByText("손익통산이란?");

    // 열기
    await user.click(button);
    let wrapper = screen.getByText("손익통산 설명 텍스트입니다.").closest(".grid");
    expect(wrapper).toHaveClass("opacity-100");

    // 닫기
    await user.click(button);
    wrapper = screen.getByText("손익통산 설명 텍스트입니다.").closest(".grid");
    expect(wrapper).toHaveClass("opacity-0");
  });

  test("다른 항목 클릭 → 이전 항목 닫히고 새 항목 열림 (단일 열기)", async () => {
    const { user } = setup();

    // 첫 번째 열기
    await user.click(screen.getByText("손익통산이란?"));
    expect(
      screen.getByText("손익통산 설명 텍스트입니다.").closest(".grid")
    ).toHaveClass("opacity-100");

    // 두 번째 클릭 → 첫 번째 닫히고 두 번째 열림
    await user.click(screen.getByText("9.9% 분리과세란?"));

    expect(
      screen.getByText("손익통산 설명 텍스트입니다.").closest(".grid")
    ).toHaveClass("opacity-0");
    expect(
      screen.getByText("분리과세 상세 설명입니다.").closest(".grid")
    ).toHaveClass("opacity-100");
  });

  test("셰브론 아이콘: 열린 항목은 rotate-180 클래스", async () => {
    const { user } = setup();
    const buttons = screen.getAllByRole("button");

    // 첫 번째 항목 클릭
    await user.click(buttons[0]);

    // 열린 항목의 SVG는 rotate-180
    const openSvg = buttons[0].querySelector("svg");
    expect(openSvg).toHaveClass("rotate-180");

    // 닫힌 항목의 SVG는 rotate-180 없음
    const closedSvg = buttons[1].querySelector("svg");
    expect(closedSvg).not.toHaveClass("rotate-180");
  });

  test("className prop이 적용됨", () => {
    render(<Accordion items={ITEMS} className="custom-class" />);
    // 최상위 div에 custom-class 적용 확인
    const container = screen.getByText("손익통산이란?").closest(".divide-y");
    expect(container).toHaveClass("custom-class");
  });
});
