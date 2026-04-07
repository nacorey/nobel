import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import { OverseasStockCalculator } from "@/features/calculator";

export const metadata: Metadata = { title: "해외주식 양도소득세" };

export default function OverseasPage() {
  return (
    <>
      <Header title="해외주식 양도소득세" backHref="/tax" />
      <div className="px-4 pt-4">
        <OverseasStockCalculator />
      </div>
    </>
  );
}
