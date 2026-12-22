"use client";

import { DropdownMenu as Primitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const DropdownMenu = Primitive.Root;
export const DropdownMenuTrigger = Primitive.Trigger;

export const DropdownMenuContent = ({ className, ...props }: ComponentProps<typeof Primitive.Content>) => (
  <Primitive.Portal>
    <Primitive.Content sideOffset={8} align="end" className={cn("z-50 min-w-56 rounded-lg border bg-popover p-1 shadow-xl shadow-black/40 data-[state=open]:animate-in data-[state=open]:fade-in", className)} {...props} />
  </Primitive.Portal>
);
export const DropdownMenuItem = ({ className, ...props }: ComponentProps<typeof Primitive.Item>) => (
  <Primitive.Item className={cn("flex min-h-10 cursor-pointer items-center gap-2 rounded-md px-3 text-sm outline-none data-highlighted:bg-secondary [&_svg]:size-4 [&_svg]:text-muted-foreground", className)} {...props} />
);
export const DropdownMenuLabel = ({ className, ...props }: ComponentProps<typeof Primitive.Label>) => (
  <Primitive.Label className={cn("px-3 py-2 text-sm", className)} {...props} />
);
export const DropdownMenuSeparator = () => <Primitive.Separator className="my-1 h-px bg-border" />;
