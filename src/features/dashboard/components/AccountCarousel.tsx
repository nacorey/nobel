import Link from "next/link";
import { formatKRW, formatPercent } from "@/lib/utils/format";
import { ACCOUNT_TYPE_LABELS } from "@/types/account";
import type { Account } from "@/types/account";

interface AccountCarouselProps {
  accounts: Account[];
}

const TYPE_COLORS: Record<string, string> = {
  PENSION_SAVINGS: "bg-primary",
  IRP: "bg-secondary",
  ISA: "bg-success",
  OVERSEAS_STOCK: "bg-warning",
  DOMESTIC_STOCK: "bg-accent",
  GENERAL: "bg-muted-foreground",
};

export default function AccountCarousel({ accounts }: AccountCarouselProps) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-foreground mb-3">내 계좌</h2>
      <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 scrollbar-hide">
        {accounts.map((acc) => {
          const isPositive = acc.returnRate >= 0;
          return (
            <div
              key={acc.id}
              className="min-w-[160px] shrink-0 snap-start rounded-2xl border border-border bg-card p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    TYPE_COLORS[acc.type] || "bg-muted-foreground"
                  }`}
                />
                <span className="text-xs text-muted-foreground">
                  {ACCOUNT_TYPE_LABELS[acc.type]}
                </span>
              </div>
              <p className="text-sm font-semibold text-foreground truncate">
                {acc.name}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {acc.provider}
              </p>
              <p className="text-base font-bold text-foreground mt-2">
                {formatKRW(acc.balance, true)}
              </p>
              <span
                className={`text-xs font-medium ${
                  isPositive ? "text-success" : "text-destructive"
                }`}
              >
                {isPositive ? "+" : ""}
                {formatPercent(acc.returnRate)}
              </span>
            </div>
          );
        })}

        <Link
          href="/accounts"
          className="min-w-[160px] shrink-0 snap-start flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border p-4 hover:border-primary/40 hover:bg-muted/30 transition-colors"
        >
          <svg
            className="h-8 w-8 text-muted-foreground mb-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          <span className="text-xs text-muted-foreground">계좌 추가</span>
        </Link>
      </div>
    </div>
  );
}
