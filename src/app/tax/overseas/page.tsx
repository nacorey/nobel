import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Header from "@/components/layout/Header";

const OverseasStockCalculator = dynamic(
  () => import("@/features/calculator/components/OverseasStockCalculator"),
  {
    loading: () => <CalculatorSkeleton />,
  }
);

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

function CalculatorSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
        <div className="h-12 bg-muted rounded-lg" />
        <div className="h-12 bg-muted rounded-lg" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="h-16 bg-muted rounded-xl" />
        <div className="h-16 bg-muted rounded-xl" />
        <div className="h-16 bg-muted rounded-xl" />
        <div className="h-16 bg-muted rounded-xl" />
      </div>
    </div>
  );
}
