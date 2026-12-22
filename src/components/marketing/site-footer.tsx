import Link from "next/link";
import { Logo } from "@/components/logo";
import { site } from "@/config/site";

const groups = [
  { title: "Product", links: [["Features", "/features"], ["Image generator", "/ai-image-generator"], ["Video generator", "/ai-video-generator"], ["Poster generator", "/ai-poster-generator"], ["Pricing", "/pricing"]] },
  { title: "Company", links: [["About", "/about"], ["Contact", "/contact"]] },
  { title: "Legal", links: [["Terms", "/terms"], ["Privacy policy", "/privacy"]] },
] as const;

export const SiteFooter = () => (
  <footer className="mt-24 border-t">
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_repeat(3,1fr)]">
      <div><Logo /><p className="mt-3 text-sm text-muted-foreground">{site.tagline}</p></div>
      {groups.map((g) => (
        <nav key={g.title} aria-label={g.title} className="text-sm">
          <p className="font-medium">{g.title}</p>
          <ul className="mt-2">{g.links.map(([label, href]) => <li key={href}><Link href={href} className="inline-block py-1.5 text-muted-foreground hover:text-foreground">{label}</Link></li>)}</ul>
        </nav>
      ))}
    </div>
  </footer>
);
