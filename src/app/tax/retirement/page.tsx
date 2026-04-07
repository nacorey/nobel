import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Header from "@/components/layout/Header";

const RetirementTaxCalculator = dynamic(
  () => import("@/features/calculator/RetirementTaxCalculator"),
  {
    loading: () => <CalculatorSkeleton />,
  }
);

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

function CalculatorSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
        <div className="h-12 bg-muted rounded-lg" />
        <div className="h-12 bg-muted rounded-lg" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="h-20 bg-muted rounded-2xl" />
        <div className="h-20 bg-muted rounded-2xl" />
        <div className="h-20 bg-muted rounded-2xl" />
      </div>
    </div>
  );
}
