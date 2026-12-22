import { formatDate } from "@/lib/utils";

const labels: Record<string, string> = { "credits.adjust": "Adjusted credits", "user.suspend": "Suspended user", "user.reactivate": "Reactivated user" };
interface Row { id: string; action: string; reason: string | null; before: unknown; after: unknown; createdAt: Date; actor: { email: string } }

const change = (r: Row) => {
  const b = r.before as { balance?: number } | null, a = r.after as { balance?: number } | null;
  return b?.balance !== undefined && a?.balance !== undefined ? ` from ${b.balance} to ${a.balance}` : "";
};

export const AuditList = ({ rows }: { rows: Row[] }) =>
  rows.length === 0 ? <p className="text-muted-foreground">No admin actions recorded yet.</p> : (
    <ul className="divide-y text-sm">
      {rows.map((r) => (
        <li key={r.id} className="py-3 first:pt-0 last:pb-0">
          <p>{labels[r.action] ?? r.action}{change(r)}</p>
          {r.reason && <p className="text-muted-foreground">Reason: {r.reason}</p>}
          <p className="text-muted-foreground">{r.actor.email}, {formatDate(r.createdAt)}</p>
        </li>
      ))}
    </ul>
  );
