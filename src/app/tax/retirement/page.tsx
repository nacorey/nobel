import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import { RetirementTaxCalculator } from "@/features/calculator";

export const metadata: Metadata = { title: "퇴직소득세 계산기" };

export default function RetirementPage() {
  return (
    <>
      <Header title="퇴직소득세" backHref="/tax" />
      <div className="px-4 pt-4">
        <RetirementTaxCalculator />
      </div>
    </>
  );
}
