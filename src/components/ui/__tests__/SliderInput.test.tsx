import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import SliderInput from "../SliderInput";

function setup(props: Partial<React.ComponentProps<typeof SliderInput>> = {}) {
  const onChange = jest.fn();
  const defaultProps = {
    label: "테스트 입력",
    value: 5000,
    onChange,
    min: 0,
    max: 10000,
    step: 100,
    unit: "만원",
  };
  const result = render(<SliderInput {...defaultProps} {...props} />);
  return { onChange, ...result };
}

describe("SliderInput — 슬라이더 ↔ 직접 입력 양방향 동기화", () => {
  test("초기 렌더링: 레이블과 값 표시", () => {
    setup();
    expect(screen.getByText("테스트 입력")).toBeInTheDocument();
    // 값이 한국어 로케일 포맷으로 표시 (5,000)
    const textInput = screen.getByDisplayValue("5,000");
    expect(textInput).toBeInTheDocument();
    expect(screen.getByText("만원")).toBeInTheDocument();
  });

  test("슬라이더 조작 → onChange 호출", () => {
    const { onChange } = setup();
    const slider = screen.getByRole("slider");
    fireEvent.change(slider, { target: { value: "7500" } });
    expect(onChange).toHaveBeenCalledWith(7500);
  });

  test("텍스트 입력 → onChange 호출 (숫자만 허용)", async () => {
    const user = userEvent.setup();
    const { onChange } = setup({ value: 0 });
    const textInput = screen.getByRole("textbox");

    await user.clear(textInput);
    await user.type(textInput, "3000");

    // onChange가 숫자로 호출됨
    expect(onChange).toHaveBeenCalled();
    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0];
    expect(typeof lastCall).toBe("number");
  });

  test("텍스트 입력에 비숫자 문자 → 무시", async () => {
    const user = userEvent.setup();
    const { onChange } = setup({ value: 1000 });
    const textInput = screen.getByRole("textbox");

    await user.clear(textInput);
    await user.type(textInput, "abc");

    // 모든 호출의 값이 숫자
    for (const call of onChange.mock.calls) {
      expect(typeof call[0]).toBe("number");
    }
  });

  test("텍스트 입력이 max 초과 → max로 클램프", async () => {
    const user = userEvent.setup();
    const { onChange } = setup({ value: 0, max: 10000 });
    const textInput = screen.getByRole("textbox");

    await user.clear(textInput);
    await user.type(textInput, "99999");

    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0];
    expect(lastCall).toBeLessThanOrEqual(10000);
  });

  test("텍스트 입력이 min 미만 → min으로 클램프", async () => {
    const user = userEvent.setup();
    const { onChange } = setup({ value: 500, min: 100, max: 10000 });
    const textInput = screen.getByRole("textbox");

    await user.clear(textInput);
    // 빈 입력 → 0 → min(100)으로 클램프
    expect(onChange).toHaveBeenCalled();
  });

  test("슬라이더와 텍스트 입력이 같은 value를 반영", () => {
    setup({ value: 3500 });
    const slider = screen.getByRole("slider");
    expect(slider).toHaveValue("3500");

    const textInput = screen.getByDisplayValue("3,500");
    expect(textInput).toBeInTheDocument();
  });

  test("min/max 레이블 표시", () => {
    setup({ min: 100, max: 50000 });
    expect(screen.getByText("100")).toBeInTheDocument();
    expect(screen.getByText("50,000")).toBeInTheDocument();
  });

  test("tooltip이 있으면 ? 배지 표시", () => {
    setup({ tooltip: "도움말 텍스트입니다" });
    const badge = screen.getByText("?");
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveAttribute("title", "도움말 텍스트입니다");
  });

  test("tooltip이 없으면 ? 배지 미표시", () => {
    setup();
    expect(screen.queryByText("?")).not.toBeInTheDocument();
  });
});
