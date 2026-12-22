import { Coins } from "lucide-react";
import Link from "next/link";
import { formatNumber } from "@/lib/utils";

export const CreditBalance = ({ balance }: { balance: number }) => (
  <Link href="/dashboard/billing" className="flex h-10 items-center gap-2 rounded-lg border px-3 text-sm tabular-nums hover:bg-secondary">
    <Coins className="size-4 text-violet-text" aria-hidden />{formatNumber(balance)}<span className="hidden text-muted-foreground sm:inline">credits</span><span className="sr-only sm:hidden">credits</span>
  </Link>
);
