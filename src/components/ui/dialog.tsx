"use client";

import { X } from "lucide-react";
import { Dialog as Primitive } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const Dialog = Primitive.Root;
export const DialogTrigger = Primitive.Trigger;
export const DialogClose = Primitive.Close;

const overlay = "fixed inset-0 z-50 bg-black/70 data-[state=open]:animate-in data-[state=open]:fade-in data-[state=closed]:animate-out data-[state=closed]:fade-out";
const closeButton = "absolute top-3 right-3 grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground";

export function DialogContent({ title, description, children, className }: { title: string; description?: string; children: ReactNode; className?: string }) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className={overlay} />
      <Primitive.Content
        aria-describedby={description ? undefined : ""}
        className={cn("fixed top-1/2 left-1/2 z-50 grid max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto rounded-xl border bg-popover p-6 data-[state=open]:animate-in data-[state=open]:zoom-in-95 data-[state=open]:fade-in", className)}
      >
        <div className="pr-8">
          <Primitive.Title className="font-display text-lg font-semibold">{title}</Primitive.Title>
          {description && <Primitive.Description className="mt-1 text-sm text-muted-foreground">{description}</Primitive.Description>}
        </div>
        {children}
        <Primitive.Close className={closeButton} aria-label="Close"><X className="size-4" /></Primitive.Close>
      </Primitive.Content>
    </Primitive.Portal>
  );
}

/** Side drawer used for navigation on small screens. */
export function DrawerContent({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className={overlay} />
      <Primitive.Content aria-describedby="" className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col overflow-y-auto border-r bg-card p-4 data-[state=open]:animate-in data-[state=open]:slide-in-from-left data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left">
        <Primitive.Title className="sr-only">{title}</Primitive.Title>
        {children}
        <Primitive.Close className={closeButton} aria-label="Close menu"><X className="size-4" /></Primitive.Close>
      </Primitive.Content>
    </Primitive.Portal>
  );
}
