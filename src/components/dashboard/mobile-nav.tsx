"use client";

import { Menu } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger, DrawerContent } from "@/components/ui/dialog";
import { type Area, SidebarNav } from "./sidebar";

export function MobileNav({ area }: { area: Area }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu"><Menu /></Button></DialogTrigger>
      <DrawerContent title="Menu"><div className="mb-6 px-1"><Logo href={`/${area}`} /></div><SidebarNav area={area} onNavigate={() => setOpen(false)} /></DrawerContent>
    </Dialog>
  );
}
