import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import { IsaCalculator } from "@/features/calculator";

export const metadata: Metadata = { title: "ISA 세금 계산" };

export default function IsaPage() {
  return (
    <>
      <Header title="ISA" backHref="/tax" />
      <div className="px-4 pt-4">
        <IsaCalculator />
      </div>
    </>
  );
}
