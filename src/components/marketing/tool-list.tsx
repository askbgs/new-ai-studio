import { Badge } from "@/components/ui/badge";
import { modules } from "@/config/modules";

export const ToolList = () => (
  <ul className="divide-y border-y">
    {modules.map(({ key, name, summary, icon: Icon, enabled }) => (
      <li key={key} className="grid grid-cols-[auto_1fr] items-start gap-x-4 gap-y-1 py-5 md:grid-cols-[auto_16rem_1fr_auto] md:items-center">
        <Icon className="mt-0.5 size-5 text-violet-text md:mt-0" aria-hidden />
        <h3 className="text-lg font-semibold">{name}</h3>
        <p className="col-start-2 text-muted-foreground md:col-start-auto">{summary}</p>
        <Badge tone={enabled ? "success" : "neutral"} className="col-start-2 mt-1 justify-self-start md:col-start-auto md:mt-0">{enabled ? "Available" : "In development"}</Badge>
      </li>
    ))}
  </ul>
);
