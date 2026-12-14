import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { Brand } from "@/components/site/Brand";
import { TEMPLATES } from "@/lib/constants";

const PRODUCT_LINKS = [
  { href: "/editor", label: "Open editor" },
  { href: "/cover-letter", label: "Cover letter maker" },
  { href: "/#templates", label: "Templates" },
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
];

const TRUST_LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/about", label: "About" },
  { href: "/data-and-backups", label: "Data & backups" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto grid w-full max-w-[1160px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_0.6fr_0.7fr]">
        <div>
          <Brand />
          <p className="mt-4 max-w-[340px] text-[12px] leading-relaxed text-muted">
            A free, local-first CV builder with {TEMPLATES.length} editorial templates, live A4
            pages, and clean PDF or Word exports.
          </p>
          <p className="mt-4 inline-flex items-center gap-1.5 text-[10.5px] font-medium text-[#475569]">
            <LockKeyhole className="size-3" strokeWidth={1.9} aria-hidden="true" />
            No accounts. No uploads to us. No tracking.
          </p>
        </div>
        <div>
          <p className="text-[9.5px] font-semibold tracking-[0.16em] text-muted uppercase">
            Product
          </p>
          <ul className="mt-3 space-y-2 text-[12px] text-ink-soft">
            {PRODUCT_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} prefetch={false} className="transition-colors hover:text-rust">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[9.5px] font-semibold tracking-[0.16em] text-muted uppercase">
            Trust
          </p>
          <ul className="mt-3 space-y-2 text-[12px] text-ink-soft">
            {TRUST_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} prefetch={false} className="transition-colors hover:text-rust">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-2 px-4 py-5 text-[10.5px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} KriCV. Free CV maker.</p>
          <p>No account. No upload to us. Local by default; optional AI rewrite sends only what you choose.</p>
        </div>
      </div>
    </footer>
  );
}
