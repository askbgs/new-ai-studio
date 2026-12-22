import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const Section = ({ title, intro, children, className, id }: { title?: string; intro?: string; children: ReactNode; className?: string; id?: string }) => (
  <section id={id} className={cn("mx-auto max-w-7xl scroll-mt-20 px-4 pt-20 sm:px-6 sm:pt-28", className)}>
    {title && <h2 className="display-wide max-w-3xl text-3xl sm:text-4xl">{title}</h2>}
    {intro && <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{intro}</p>}
    <div className={title ? "mt-10" : undefined}>{children}</div>
  </section>
);

export const PageIntro = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-24">
    <h1 className="display-wide max-w-4xl text-4xl sm:text-6xl">{title}</h1>
    {children && <div className="mt-5 max-w-2xl text-lg text-muted-foreground">{children}</div>}
  </div>
);
