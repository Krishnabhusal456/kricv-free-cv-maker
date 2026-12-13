import Link from "next/link";
import { ArrowUpRight, Gauge, Link2, MessageSquareQuote, Quote } from "lucide-react";
import { SOCIAL_PROOF_ITEMS, SOCIAL_PROOF_PLACEHOLDERS } from "@/lib/social-proof";

const PLACEHOLDER_ICONS = [MessageSquareQuote, Gauge, Link2];

export function SocialProof() {
  const hasItems = SOCIAL_PROOF_ITEMS.length > 0;

  return (
    <section
      id="social-proof"
      aria-labelledby="social-proof-title"
      className="scroll-mt-20 border-y border-line/70 bg-white/60 py-16 sm:py-20"
    >
      <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-[620px]">
            <p className="text-[10px] font-semibold tracking-[0.18em] text-rust uppercase">
              Social proof
            </p>
            <h2
              id="social-proof-title"
              className="mt-3 font-display text-[30px] leading-[1.05] font-bold tracking-[-0.04em] text-ink sm:text-[36px]"
            >
              Real stories only.
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
              No invented testimonials and no anonymous five-star badges. This space is ready for
              quotes, outcomes, and links that real people have agreed to publish.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-[9px] font-semibold tracking-[0.1em] text-[#64748b] uppercase">
            <span className="size-1.5 rounded-full bg-[#f59e0b]" aria-hidden="true" />
            {hasItems ? "Verified by permission" : "Placeholders"}
          </span>
        </div>

        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {hasItems
            ? SOCIAL_PROOF_ITEMS.map((item) => (
                <figure
                  key={`${item.name}-${item.quote}`}
                  className="flex flex-col rounded-2xl border border-line bg-white p-5"
                >
                  <Quote className="size-5 text-rust" strokeWidth={1.8} aria-hidden="true" />
                  <blockquote className="mt-3 flex-1 text-[12.5px] leading-[1.7] text-ink-soft">
                    {item.quote}
                  </blockquote>
                  {item.metric ? (
                    <p className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-rust-soft px-2 py-1 text-[10px] font-semibold text-rust">
                      {item.metric}
                    </p>
                  ) : null}
                  <figcaption className="mt-4 border-t border-line pt-3">
                    <p className="text-[11.5px] font-semibold text-ink">{item.name}</p>
                    <p className="mt-0.5 text-[10.5px] text-muted">{item.role}</p>
                    {item.href ? (
                      <Link
                        href={item.href}
                        className="mt-2 inline-flex items-center gap-1 text-[10.5px] font-semibold text-rust hover:underline"
                      >
                        View source
                        <ArrowUpRight className="size-3" strokeWidth={2} aria-hidden="true" />
                      </Link>
                    ) : null}
                  </figcaption>
                </figure>
              ))
            : SOCIAL_PROOF_PLACEHOLDERS.map((slot, index) => {
                const Icon = PLACEHOLDER_ICONS[index] ?? MessageSquareQuote;
                return (
                  <div
                    key={slot.label}
                    className="flex min-h-[172px] flex-col rounded-2xl border border-dashed border-line-strong bg-[#fbfcfe] p-5"
                  >
                    <span className="flex size-8 items-center justify-center rounded-[9px] border border-line bg-white text-[#94a3b8]">
                      <Icon className="size-3.5" strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <p className="mt-4 text-[12.5px] font-semibold text-ink">{slot.label}</p>
                    <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">{slot.detail}</p>
                    <span className="mt-auto pt-4 text-[9px] font-semibold tracking-[0.12em] text-muted uppercase">
                      Placeholder
                    </span>
                  </div>
                );
              })}
        </div>

        {!hasItems && (
          <p className="mt-5 text-[11px] leading-relaxed text-muted">
            Add real entries to <code className="rounded bg-white px-1 py-0.5 font-mono text-[10px] text-ink-soft">lib/social-proof.ts</code>.
            The placeholders disappear as soon as the list has content.
          </p>
        )}
      </div>
    </section>
  );
}
