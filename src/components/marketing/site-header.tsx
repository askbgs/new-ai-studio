"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger, DrawerContent } from "@/components/ui/dialog";

const links = [
  ["Features", "/features"], ["Images", "/ai-image-generator"], ["Video", "/ai-video-generator"],
  ["Posters", "/ai-poster-generator"], ["Pricing", "/pricing"],
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden gap-1 md:flex">
          {links.map(([label, href]) => <Link key={href} href={href} className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground">{label}</Link>)}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Button asChild variant="ghost" className="hidden sm:inline-flex"><Link href="/login">Sign in</Link></Button>
          <Button asChild><Link href="/register">Start creating</Link></Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu"><Menu /></Button></DialogTrigger>
            <DrawerContent title="Menu">
              <Logo />
              <nav aria-label="Mobile" className="mt-6 grid gap-1">
                {[...links, ["Sign in", "/login"] as const].map(([label, href]) => (
                  <Link key={href} href={href} onClick={() => setOpen(false)} className="rounded-md px-3 py-3 hover:bg-secondary">{label}</Link>
                ))}
              </nav>
            </DrawerContent>
          </Dialog>
        </div>
      </div>
    </header>
  );
}
