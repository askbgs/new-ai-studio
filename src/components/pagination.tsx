import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Pagination({ page, pageCount, href, params = {} }: { page: number; pageCount: number; href: string; params?: Record<string, string> }) {
  if (pageCount <= 1) return null;
  const to = (p: number) => `${href}?${new URLSearchParams({ ...params, page: String(p) })}`;
  return (
    <nav aria-label="Pages" className="mt-5 flex items-center justify-between gap-4 text-sm">
      {page > 1 ? <Button asChild variant="outline" size="sm"><Link href={to(page - 1)}>Newer</Link></Button> : <span />}
      <span className="text-muted-foreground tabular-nums">Page {page} of {pageCount}</span>
      {page < pageCount ? <Button asChild variant="outline" size="sm"><Link href={to(page + 1)}>Older</Link></Button> : <span />}
    </nav>
  );
}
