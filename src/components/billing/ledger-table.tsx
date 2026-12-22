import { cn, formatDate, formatNumber, formatSigned } from "@/lib/utils";

const labels: Record<string, string> = {
  PURCHASE: "Purchase", SUBSCRIPTION_ALLOCATION: "Plan credits", RESERVATION: "Held for job", SETTLEMENT: "Job completed",
  REFUND: "Returned", ADMIN_ADJUSTMENT: "Adjustment", EXPIRATION: "Expired",
};
interface Row { id: string; type: string; amount: number; balanceAfter: number; description: string; createdAt: Date }

export const LedgerTable = ({ rows }: { rows: Row[] }) => (
  <div className="-mx-5 overflow-x-auto px-5">
    <table className="w-full min-w-lg text-left text-sm">
      <thead className="text-muted-foreground"><tr>{["Date", "Type", "Details"].map((h) => <th key={h} className="pr-4 pb-2 font-normal">{h}</th>)}<th className="pr-4 pb-2 text-right font-normal">Credits</th><th className="pb-2 text-right font-normal">Balance</th></tr></thead>
      <tbody className="divide-y border-t">
        {rows.map((r) => (
          <tr key={r.id}>
            <td className="py-3 pr-4 whitespace-nowrap">{formatDate(r.createdAt)}</td><td className="pr-4 whitespace-nowrap">{labels[r.type]}</td><td className="pr-4 text-muted-foreground">{r.description}</td>
            <td className={cn("pr-4 text-right tabular-nums", r.amount > 0 && "text-success")}>{formatSigned(r.amount)}</td><td className="text-right tabular-nums">{formatNumber(r.balanceAfter)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
