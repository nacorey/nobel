import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Header from "@/components/layout/Header";

const IsaCalculator = dynamic(
  () => import("@/features/calculator/components/IsaCalculator"),
  {
    loading: () => <CalculatorSkeleton />,
  }
);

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
