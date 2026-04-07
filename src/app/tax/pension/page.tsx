import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import { PensionCalculator } from "@/features/calculator";

export const metadata: Metadata = { title: "연금저축 · IRP 세액공제" };

export default function PensionPage() {
  return (
    <>
      <Header title="연금저축 · IRP" backHref="/tax" />
      <div className="px-4 pt-4">
        <PensionCalculator />
      </div>
    </>
  );
}
