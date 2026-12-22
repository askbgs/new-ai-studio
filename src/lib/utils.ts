import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const formatNumber = (n: number) => new Intl.NumberFormat("en").format(n);
export const formatSigned = (n: number) => (n > 0 ? `+${formatNumber(n)}` : formatNumber(n));
export const formatDate = (d: Date | string) =>
  new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(d));
export const formatMoney = (minor: number, currency: string) =>
  new Intl.NumberFormat("en", {
    style: "currency", currency, currencyDisplay: currency === "LKR" ? "code" : "symbol",
    minimumFractionDigits: minor % 100 === 0 ? 0 : 2,
  }).format(minor / 100);
export const initials = (name: string | null, email: string) =>
  (name || email).split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((p) => Array.from(p)[0]).join("").toUpperCase();
