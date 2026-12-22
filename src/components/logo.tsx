import Link from "next/link";
import { site } from "@/config/site";

/** Crop marks around a violet field: the frame every piece of work is made in. */
export const Mark = ({ className = "size-7" }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden>
    <rect x="7" y="7" width="18" height="18" rx="3" fill="#7433ff" />
    <path d="M7 25 18 14l7 7v1a3 3 0 0 1-3 3Z" fill="#4c8dff" />
    <path d="M1.5 7H4M7 1.5V4M30.5 25H28M25 30.5V28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const Logo = ({ href = "/" }: { href?: string }) => (
  <Link href={href} className="inline-flex items-center gap-2 rounded-md font-display text-lg font-semibold">
    <Mark />{site.name}
  </Link>
);
