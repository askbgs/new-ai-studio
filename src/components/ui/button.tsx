import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-55 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-[#8650ff]",
        secondary: "bg-secondary text-secondary-foreground hover:bg-[#383544]",
        outline: "border border-input hover:bg-secondary",
        ghost: "hover:bg-secondary",
        destructive: "bg-[#c5322a] text-white hover:bg-[#d9443b]",
      },
      size: { default: "h-10 px-4 text-sm", sm: "h-8 px-3 text-sm", lg: "h-12 px-6 text-base", icon: "size-10" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

interface Props extends ComponentProps<"button">, VariantProps<typeof buttonVariants> { asChild?: boolean; busy?: boolean }

export function Button({ className, variant, size, asChild, busy, disabled, children, type = "button", ...props }: Props) {
  if (asChild) return <Slot.Root className={cn(buttonVariants({ variant, size }), className)} {...props}>{children}</Slot.Root>;
  return (
    <button type={type} className={cn(buttonVariants({ variant, size }), className)} disabled={disabled || busy} aria-busy={busy} {...props}>
      {busy && <LoaderCircle className="animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
