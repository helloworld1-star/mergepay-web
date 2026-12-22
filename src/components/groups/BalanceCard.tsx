"use client";

import { Card, CardContent } from "../ui/card";
import { Money } from "../amount";
import { formatCurrencyAmount } from "@/lib/format";
import { SkeletonBoundary, BalanceCardSkeleton } from "../ui/skeleton";

export interface BalanceCardProps {
  amount: string | number | null | undefined;
  assetCode?: string | null;
  label?: string;
  className?: string;
  isPending?: boolean;
}

export function BalanceCard({
  amount,
  assetCode = "XLM",
  label = "Balance",
  className = "",
  isPending = false,
}: BalanceCardProps) {
  return (
    <div className="w-full max-w-full overflow-hidden p-2 sm:p-4 min-h-[44px] flex flex-col justify-center">
      <SkeletonBoundary isPending={isPending} skeleton={<BalanceCardSkeleton className={className} />}>
        <Card className={className}>
          <CardContent className="p-4 space-y-1">
            <p className="text-[10px] uppercase tracking-widest text-ink/50">{label}</p>
            <div className="font-mono text-2xl font-bold">
              <Money value={amount} assetCode={assetCode} />
            </div>
          </CardContent>
        </Card>
      </SkeletonBoundary>
    </div>
  );
}
