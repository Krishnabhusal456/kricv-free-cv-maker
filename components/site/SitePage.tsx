import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

export function SitePage({
  eyebrow,
  title,
  intro,
  updated,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <SiteHeader />

      <main id="main" className="mx-auto w-full max-w-[860px] px-4 py-14 sm:px-6 sm:py-20">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-muted transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <ArrowLeft className="size-3.5" strokeWidth={2} aria-hidden="true" />
          Back to KriCV
        </Link>

        <header className="mt-8">
          <p className="text-[10px] font-semibold tracking-[0.18em] text-rust uppercase">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-display text-[36px] leading-[1.02] font-bold tracking-[-0.045em] text-ink sm:text-[46px]">
            {title}
          </h1>
          <p className="mt-4 max-w-[680px] text-[14px] leading-[1.7] text-ink-soft sm:text-[15px]">
            {intro}
          </p>
          <p className="mt-4 text-[10.5px] font-medium text-muted">Last updated {updated}</p>
        </header>

        <div className="mt-10 space-y-8">{children}</div>

        <aside className="mt-12 rounded-2xl border border-[#dbeafe] bg-[#eff6ff] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-white text-rust shadow-sm">
              <LockKeyhole className="size-4" strokeWidth={1.9} aria-hidden="true" />
            </span>
            <div>
              <p className="text-[13px] font-semibold text-ink">
                No account. No upload to us. Your CV is local by default.
              </p>
              <p className="mt-1.5 max-w-[620px] text-[11.5px] leading-relaxed text-[#475569]">
                Clearing this site&apos;s browser data deletes every CV stored here. Download a
                JSON backup before clearing site data or switching devices. The optional AI
                rewrite sends only the passage you choose, directly to your provider, after you
                press Send.
              </p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[11px] font-semibold text-rust">
                <Link href="/data-and-backups" className="inline-flex items-center gap-1 hover:underline">
                  How backups work
                  <ArrowRight className="size-3" strokeWidth={2.1} aria-hidden="true" />
                </Link>
                <Link href="/privacy" className="inline-flex items-center gap-1 hover:underline">
                  Read the privacy page
                  <ArrowRight className="size-3" strokeWidth={2.1} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </main>

      <SiteFooter />
    </div>
  );
}

export function InfoSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <h2 className="font-display text-[20px] leading-[1.15] font-bold tracking-[-0.03em] text-ink">
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-[12.5px] leading-[1.75] text-ink-soft">{children}</div>
    </section>
  );
}

export function InfoList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <span
            aria-hidden="true"
            className="mt-[0.55rem] size-1.5 shrink-0 rounded-full bg-rust"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
