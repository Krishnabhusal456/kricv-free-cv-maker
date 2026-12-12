import Link from "next/link";
import { cn } from "@/lib/utils";

export function Brand({
  className,
  showTagline = true,
}: {
  className?: string;
  showTagline?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn(
        "flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:ring-offset-2",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="relative flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-ink shadow-[0_2px_6px_rgba(15,23,42,0.22)]"
      >
        <span className="font-display text-[19px] leading-none font-bold text-white">K</span>
        <span className="absolute right-[3px] bottom-[3px] size-[5px] rounded-full bg-rust" />
      </span>
      <span className="flex items-baseline gap-2">
        <span className="font-display text-[22px] leading-none font-bold tracking-[-0.035em] text-ink">
          KriCV
        </span>
        {showTagline && (
          <span className="hidden text-[9px] font-semibold tracking-[0.17em] text-[#64748b] uppercase sm:inline">
            Free CV maker
          </span>
        )}
      </span>
    </Link>
  );
}
