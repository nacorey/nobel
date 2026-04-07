import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { formatKRW, formatPercent } from "@/lib/utils/format";

export const metadata: Metadata = { title: "계좌 통합" };

const mockAccounts = [
  { name: "연금저축 (미래에셋)", type: "연금저축", balance: 32_000_000, returnRate: 12.3, estimatedTax: 0 },
  { name: "IRP (삼성증권)", type: "IRP", balance: 18_500_000, returnRate: 8.7, estimatedTax: 0 },
  { name: "ISA (키움증권)", type: "ISA", balance: 25_600_000, returnRate: 6.2, estimatedTax: 198_000 },
  { name: "해외주식 (키움증권)", type: "해외주식", balance: 56_200_000, returnRate: 15.4, estimatedTax: 1_870_000 },
  { name: "국내주식 (삼성증권)", type: "국내주식", balance: 25_020_000, returnRate: -2.1, estimatedTax: 0 },
];

export default function AccountsPage() {
  const total = mockAccounts.reduce((s, a) => s + a.balance, 0);

  return (
    <>
      <Header title="계좌 통합" />
      <div className="space-y-4 px-4 pt-4">
        <div className="rounded-xl bg-primary/5 border border-primary/10 px-4 py-3">
          <p className="text-xs text-muted-foreground">총 자산</p>
          <p className="text-2xl font-bold">{formatKRW(total, true)}</p>
        </div>

        <div className="space-y-3">
          {mockAccounts.map((account, i) => (
            <Card key={i} hover>
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold">{account.name}</h3>
                    <Badge>{account.type}</Badge>
                  </div>
                  <p className="mt-1 text-lg font-bold tabular-nums">
                    {formatKRW(account.balance, true)}
                  </p>
                </div>
                <div className="text-right">
                  <span
                    className={`text-sm font-medium ${
                      account.returnRate >= 0 ? "text-success" : "text-destructive"
                    }`}
                  >
                    {account.returnRate >= 0 ? "+" : ""}
                    {formatPercent(account.returnRate)}
                  </span>
                  {account.estimatedTax > 0 && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      예상 세금 {formatKRW(account.estimatedTax, true)}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
