import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import { FinancialIncomeCalculator } from "@/features/calculator";

export const metadata: Metadata = { title: "금융소득종합과세" };

export default function FinancialIncomePage() {
  return (
    <>
      <Header title="금융소득종합과세" backHref="/tax" />
      <div className="px-4 pt-4">
        <FinancialIncomeCalculator />
      </div>
    </>
  );
}
