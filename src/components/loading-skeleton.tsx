import { Skeleton } from "@/components/ui/skeleton";

export const LoadingSkeleton = () => (
  <div role="status" aria-label="Loading" className="grid gap-6">
    <Skeleton className="h-9 w-56" />
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}</div>
    <Skeleton className="h-72" />
  </div>
);
