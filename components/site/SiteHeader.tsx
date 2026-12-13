import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Brand } from "@/components/site/Brand";

const NAV_ITEMS = [
  { href: "/#templates", label: "Templates" },
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/cover-letter", label: "Cover letters" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1160px] items-center justify-between gap-4 px-4 sm:px-6">
        <Brand />
        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              className="text-[12.5px] font-medium text-[#475569] transition-colors hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/editor"
          prefetch={false}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[10px] bg-ink px-3.5 text-[12.5px] font-semibold text-white shadow-[0_1px_2px_rgba(15,23,42,0.18)] transition-colors hover:bg-[#1e293b] focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          Open editor
          <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
