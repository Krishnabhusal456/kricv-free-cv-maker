import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variants: Record<Variant, string> = {
  primary:
    "border border-ink bg-ink text-white shadow-[0_1px_2px_rgba(15,23,42,0.18)] hover:border-[#1e293b] hover:bg-[#1e293b] active:translate-y-px",
  secondary:
    "border border-line bg-white text-ink hover:border-line-strong hover:bg-[#f8fafc] active:translate-y-px",
  ghost: "border border-transparent bg-transparent text-ink-soft hover:bg-[#e2e8f0] hover:text-ink",
  danger:
    "border border-[#fecaca] bg-[#fef2f2] text-[#b91c1c] hover:bg-[#fee2e2] hover:border-[#fca5a5]",
};

const sizes: Record<Size, string> = {
  sm: "h-8 rounded-lg px-2.5 text-xs gap-1.5",
  md: "h-9.5 rounded-[10px] px-3.5 text-[13px] gap-2",
};

export function Button({
  variant = "secondary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex select-none items-center justify-center font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:ring-offset-2 focus-visible:ring-offset-shell disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
