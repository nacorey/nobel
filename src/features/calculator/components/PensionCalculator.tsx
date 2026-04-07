"use client";

import { useState, useMemo } from "react";
import SliderInput from "@/components/ui/SliderInput";
import Banner from "@/components/ui/Banner";
import LegalDisclaimer from "@/components/ui/LegalDisclaimer";
import ResultBox from "@/components/ui/ResultBox";
import Accordion from "@/components/ui/Accordion";
import { fmtMan } from "@/lib/utils/format";
import { calcPensionCredit } from "@/lib/tax-engine";
import { useDebounce } from "@/lib/hooks/useDebounce";

const ACCORDION_ITEMS = [
  {
    title: "세액공제란?",
    content:
      "납입한 금액의 일정 비율을 연말정산 시 돌려받는 제도입니다. 소득공제와 달리 과세표준이 아닌 세금 자체를 깎아주기 때문에 실질 혜택이 더 직접적입니다.",
  },
  {
    title: "공제율이 왜 다를까?",
    content:
      "총급여 5,500만원 이하는 16.5%, 초과는 13.2%가 적용됩니다. 상대적으로 소득이 낮은 분에게 더 높은 혜택을 주기 위한 세법 설계입니다.",
  },
];

export default function PensionCalculator() {
  const [salary, setSalary] = useState(5000);
  const [pension, setPension] = useState(400);
  const [irp, setIrp] = useState(300);

  const dSalary = useDebounce(salary);
  const dPension = useDebounce(pension);
  const dIrp = useDebounce(irp);

  const result = useMemo(
    () => calcPensionCredit(dSalary, dPension, dIrp),
    [dSalary, dPension, dIrp]
  );

  const totalContrib = Math.min(dPension, 600) + Math.min(dIrp, result.maxContrib - Math.min(dPension, 600));
  const remaining = result.maxContrib - totalContrib;

  return (
    <div className="space-y-6">
      <div className="space-y-5 rounded-2xl border border-border bg-card p-5">
        <SliderInput
          label="총급여"
          value={salary}
          onChange={setSalary}
          min={0}
          max={20000}
          step={100}
          unit="만원"
          tooltip="근로소득 총급여액 (비과세 제외)"
        />
        <SliderInput
          label="연금저축 연간 납입액"
          value={pension}
          onChange={setPension}
          min={0}
          max={600}
          step={10}
          unit="만원"
          tooltip="연금저축 계좌에 1년간 납입한 총 금액"
        />
        <SliderInput
          label="IRP 추가 납입액"
          value={irp}
          onChange={setIrp}
          min={0}
          max={900}
          step={10}
          unit="만원"
          tooltip="IRP 계좌에 추가로 납입한 금액 (연금저축 합산 900만원 한도)"
        />
      </div>

      <Banner variant="accent">
        {remaining > 0 ? (
          <>
            연말정산에서 <strong>{fmtMan(result.creditAmount)}</strong>을 돌려받을
            수 있습니다. 한도까지 <strong>{fmtMan(remaining)}</strong> 여유가
            있습니다.
          </>
        ) : (
          <>
            납입 한도를 최대로 활용하고 있습니다! 예상 공제액{" "}
            <strong>{fmtMan(result.creditAmount)}</strong> (공제율{" "}
            {result.creditRate}%)
          </>
        )}
      </Banner>

      <div className="grid grid-cols-2 gap-3">
        <ResultBox label="세액공제 금액" value={fmtMan(result.creditAmount)} highlight />
        <ResultBox label="적용 공제율" value={`${result.creditRate}%`} />
        <ResultBox label="합산 한도" value={fmtMan(result.maxContrib)} />
        <ResultBox label="잔여 한도" value={fmtMan(remaining)} />
      </div>

      <Accordion items={ACCORDION_ITEMS} />

      <LegalDisclaimer />
    </div>
  );
}
