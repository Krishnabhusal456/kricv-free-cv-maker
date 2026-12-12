import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Eye,
  FileText,
  History,
  LockKeyhole,
  Mail,
  Plus,
  ShieldCheck,
  Sparkles,
  Type,
  type LucideIcon,
} from "lucide-react";
import { TemplatePreview } from "@/components/home/TemplatePreview";
import { Brand } from "@/components/site/Brand";
import { PALETTES, TEMPLATE_MAP, TEMPLATES } from "@/lib/constants";
import type { TemplateId } from "@/lib/types";

const TEMPLATE_COUNT = TEMPLATES.length;
const PALETTE_COUNT = PALETTES.length;

export const metadata: Metadata = {
  title: "KriCV — Free CV Maker",
  description: `Build a clean, recruiter-ready CV in minutes. ${TEMPLATE_COUNT} polished templates, a true A4 preview, ATS keyword checks, and PDF or Word export — free, private, and without an account.`,
  alternates: { canonical: "/" },
};

const FEATURED_TEMPLATES: TemplateId[] = [
  "classic-pro",
  "modern-sidebar",
  "creative-accent",
  "academic",
];

const STATS = [
  { value: String(TEMPLATE_COUNT), label: "Templates" },
  { value: "15", label: "Typefaces" },
  { value: String(PALETTE_COUNT), label: "Palettes" },
  { value: "0", label: "Sign-ups required" },
];

const FEATURES: Array<{ icon: LucideIcon; title: string; body: string }> = [
  {
    icon: Eye,
    title: "A true A4 preview",
    body: "Every margin, page break, and typeface updates as you type. What you see on screen is exactly what prints.",
  },
  {
    icon: ShieldCheck,
    title: "ATS keyword check",
    body: "Paste a job description and see which important phrases your CV is missing before you hit apply.",
  },
  {
    icon: Type,
    title: "Fifteen typefaces",
    body: "From crisp Inter to classic Garamond, with line height, spacing, and colour controls that actually matter.",
  },
  {
    icon: Download,
    title: "PDF, Word, and JSON",
    body: "Export a print-perfect PDF, a clean .docx, or a full JSON backup. No watermarks and no export limits.",
  },
  {
    icon: LockKeyhole,
    title: "Private by design",
    body: "Your CV lives in this browser. No account, no upload, no backend, and no tracking hidden in your document.",
  },
  {
    icon: History,
    title: "History and sharing",
    body: "Restore an earlier draft whenever you need it, or publish a read-only link for a second pair of eyes.",
  },
];

const STEPS = [
  {
    title: "Choose a starting point",
    body: `Pick one of ${TEMPLATE_COUNT} templates, or open the sample CV to see how every control works before adding your own details.`,
  },
  {
    title: "Write and refine",
    body: "Add roles, projects, skills, and education. Reorder whole sections, tune the typography, and watch the A4 pages update live.",
  },
  {
    title: "Check and export",
    body: "Run the ATS check against a real job description, then download a PDF or Word file. Everything stays on your machine.",
  },
];

const FAQS = [
  {
    question: "Is KriCV really free?",
    answer:
      "Yes. Every template, typeface, colour control, the ATS check, and PDF or Word export are free. There is no account, no subscription, and no watermark on your CV.",
  },
  {
    question: "Where is my CV data stored?",
    answer:
      "In your browser’s local storage on this device. It is never sent to a server unless you choose to publish a share link. Clearing site data removes it, so keep a JSON backup if you need one.",
  },
  {
    question: "Can I change the design after writing?",
    answer:
      "Completely. Switch templates at any time without losing content, then adjust the typeface, accent colour, spacing, margins, columns, and header style from the Design tab.",
  },
  {
    question: "Will my CV pass ATS screening?",
    answer:
      "KriCV includes parser-safe layouts and an ATS checker that compares your content with a job description, but no tool can guarantee a specific result. Use the suggestions as a guide and always review the final file.",
  },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-semibold tracking-[0.18em] text-rust uppercase">{children}</p>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-[1160px] items-center justify-between gap-4 px-4 sm:px-6">
          <Brand />
          <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
            <a
              href="#templates"
              className="text-[12.5px] font-medium text-[#475569] transition-colors hover:text-ink"
            >
              Templates
            </a>
            <a
              href="#features"
              className="text-[12.5px] font-medium text-[#475569] transition-colors hover:text-ink"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="text-[12.5px] font-medium text-[#475569] transition-colors hover:text-ink"
            >
              How it works
            </a>
            <Link
              href="/cover-letter"
              className="text-[12.5px] font-medium text-[#475569] transition-colors hover:text-ink"
            >
              Cover letters
            </Link>
            <a
              href="#faq"
              className="text-[12.5px] font-medium text-[#475569] transition-colors hover:text-ink"
            >
              FAQ
            </a>
          </nav>
          <Link
            href="/editor"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[10px] bg-ink px-3.5 text-[12.5px] font-semibold text-white shadow-[0_1px_2px_rgba(15,23,42,0.18)] transition-colors hover:bg-[#1e293b] focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            Open editor
            <ArrowUpRight className="size-3.5" strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main id="main">
        <section className="relative isolate overflow-hidden" aria-labelledby="hero-title">
          <div aria-hidden="true" className="home-grid pointer-events-none absolute inset-0 -z-10" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 left-[6%] -z-10 size-[440px] rounded-full bg-[#dbeafe]/70 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-24 -right-24 -z-10 size-[400px] rounded-full bg-[#e0e7ff]/60 blur-3xl"
          />

          <div className="mx-auto grid w-full max-w-[1160px] gap-14 px-4 pt-16 pb-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-8 lg:pt-24 lg:pb-20">
            <div className="max-w-[560px]">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#dbeafe] bg-white px-3 py-1.5 text-[10.5px] font-semibold text-[#1d4ed8] shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                <Sparkles className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
                Free forever · No account needed
              </p>

              <h1
                id="hero-title"
                className="mt-6 font-display text-[44px] leading-[0.98] font-bold tracking-[-0.05em] text-ink sm:text-[54px] lg:text-[60px]"
              >
                A CV you’ll be{" "}
                <span className="block text-rust">proud to send.</span>
              </h1>

              <p className="mt-5 max-w-[510px] text-[15px] leading-[1.65] text-ink-soft sm:text-[16px]">
                Build a clean, recruiter-ready CV in minutes. {TEMPLATE_COUNT} considered
                templates, a true A4 preview, and PDF or Word export — free, private, and without
                the fuss.
              </p>

              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <Link
                  href="/editor"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-ink px-5 text-[13px] font-semibold text-white shadow-[0_10px_25px_-14px_rgba(15,23,42,0.55)] transition-colors hover:bg-[#1e293b] focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  Start building for free
                  <ArrowRight className="size-4" strokeWidth={2} aria-hidden="true" />
                </Link>
                <a
                  href="#templates"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-5 text-[13px] font-semibold text-ink transition-colors hover:border-line-strong hover:bg-[#f8fafc] focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  See the templates
                </a>
              </div>

              <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] font-medium text-[#475569]">
                {["No sign-up", "Stays in your browser", "Unlimited exports"].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check className="size-3.5 text-moss" strokeWidth={2.5} aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mx-auto w-full max-w-[460px]" aria-hidden="true" inert>
              <div className="relative h-[420px] sm:h-[500px] lg:h-[520px]">
                <div className="absolute top-10 left-0 w-[45%] -rotate-[7deg] rounded-xl border border-white/80 bg-white p-1.5 shadow-[0_30px_60px_-35px_rgba(15,23,42,0.35)]">
                  <div className="aspect-[210/297] overflow-hidden rounded-lg border border-line/70">
                    <TemplatePreview id="creative" />
                  </div>
                </div>
                <div className="absolute top-16 right-0 w-[45%] rotate-[6deg] rounded-xl border border-white/80 bg-white p-1.5 shadow-[0_30px_60px_-35px_rgba(15,23,42,0.35)]">
                  <div className="aspect-[210/297] overflow-hidden rounded-lg border border-line/70">
                    <TemplatePreview id="classic" />
                  </div>
                </div>
                <div className="absolute top-1/2 left-1/2 z-20 w-[70%] -translate-x-1/2 -translate-y-1/2 rotate-[1deg] rounded-2xl border border-white bg-white p-2 shadow-[0_45px_90px_-35px_rgba(15,23,42,0.38),0_0_0_1px_rgba(15,23,42,0.06)]">
                  <div className="aspect-[210/297] overflow-hidden rounded-xl border border-line/70">
                    <TemplatePreview id="modern" />
                  </div>
                </div>

                <div className="absolute top-[17%] left-0 z-30 flex items-center gap-2 rounded-xl border border-line bg-white/95 px-2.5 py-2 shadow-[0_18px_35px_-22px_rgba(15,23,42,0.35)] backdrop-blur">
                  <span className="flex size-6 items-center justify-center rounded-full bg-[#ecfdf5] text-[#15803d]">
                    <ShieldCheck className="size-3.5" strokeWidth={2.1} />
                  </span>
                  <span>
                    <span className="block text-[10px] leading-tight font-semibold text-ink">
                      ATS-friendly
                    </span>
                    <span className="block text-[8.5px] text-muted">Parser-safe layouts</span>
                  </span>
                </div>

                <div className="absolute right-0 bottom-[10%] z-30 flex items-center gap-2 rounded-xl border border-line bg-white/95 px-2.5 py-2 shadow-[0_18px_35px_-22px_rgba(15,23,42,0.35)] backdrop-blur">
                  <span className="flex size-6 items-center justify-center rounded-full bg-rust-soft text-rust">
                    <FileText className="size-3.5" strokeWidth={2.1} />
                  </span>
                  <span>
                    <span className="block text-[10px] leading-tight font-semibold text-ink">
                      PDF &amp; DOCX
                    </span>
                    <span className="block text-[8.5px] text-muted">No watermark</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[1160px] px-4 pb-16 sm:px-6 sm:pb-20">
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line shadow-[0_20px_45px_-38px_rgba(15,23,42,0.35)] sm:grid-cols-4">
              {STATS.map((stat) => (
                <div key={stat.label} className="bg-white px-4 py-5 text-center sm:py-6">
                  <p className="font-display text-[27px] leading-none font-bold tracking-[-0.04em] text-ink sm:text-[31px]">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-[9px] font-semibold tracking-[0.14em] text-muted uppercase">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 pb-16 sm:px-6 sm:pb-20" aria-labelledby="cover-letter-callout-title">
          <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-5 rounded-2xl border border-line bg-white p-5 shadow-[0_18px_45px_-38px_rgba(15,23,42,0.3)] sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div className="flex items-start gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-[#dbeafe] bg-rust-soft text-rust">
                <Mail className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />
              </span>
              <div>
                <p className="text-[9.5px] font-semibold tracking-[0.18em] text-rust uppercase">
                  Matching stationery
                </p>
                <h2
                  id="cover-letter-callout-title"
                  className="mt-1.5 font-display text-[22px] leading-[1.1] font-bold tracking-[-0.035em] text-ink sm:text-[24px]"
                >
                  Pair your CV with a cover letter.
                </h2>
                <p className="mt-2 max-w-[560px] text-[12px] leading-relaxed text-muted">
                  A guided five-step letter with five distinct templates, a live A4 preview, local
                  writing tools, and the same private PDF or Word export. Import your CV details in
                  one click — no account required.
                </p>
              </div>
            </div>
            <Link
              href="/cover-letter"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-ink px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#1e293b] focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Open cover letter maker
              <ArrowRight className="size-3.5" strokeWidth={2.1} aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section
          id="templates"
          aria-labelledby="templates-title"
          className="scroll-mt-20 border-t border-line/70 bg-white/60 py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-[560px]">
                <Eyebrow>Template gallery</Eyebrow>
                <h2
                  id="templates-title"
                  className="mt-3 font-display text-[30px] leading-[1.05] font-bold tracking-[-0.04em] text-ink sm:text-[36px]"
                >
                  {TEMPLATE_COUNT} ways to make it yours.
                </h2>
                <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
                  Start with a layout that fits the role, then make every detail your own.
                  Switching templates never changes your content.
                </p>
              </div>
              <Link
                href="/editor"
                className="inline-flex items-center gap-1.5 rounded-lg text-[12px] font-semibold text-rust transition-colors hover:text-rust-dark focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                Browse all {TEMPLATE_COUNT}
                <ArrowRight className="size-3.5" strokeWidth={2.1} aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURED_TEMPLATES.map((id) => {
                const template = TEMPLATE_MAP[id];
                return (
                  <div
                    key={id}
                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all duration-200 hover:-translate-y-1 hover:border-line-strong hover:shadow-[0_24px_50px_-32px_rgba(15,23,42,0.28)]"
                  >
                    <div className="bg-[#eef2f7] p-3">
                      <div className="aspect-[210/297] overflow-hidden rounded-lg border border-line/80 bg-white" inert>
                        <TemplatePreview id={id} />
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[13.5px] font-semibold tracking-[-0.01em]">
                          {template.name}
                        </h3>
                        <span className="rounded-full border border-line bg-[#f8fafc] px-2 py-0.5 text-[8px] font-semibold tracking-[0.08em] text-[#64748b] uppercase">
                          {template.category}
                        </span>
                      </div>
                      <p className="mt-1.5 flex-1 text-[11.5px] leading-relaxed text-muted">
                        {template.description}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-rust">
                        Use template
                        <ArrowRight
                          className="size-3 transition-transform duration-200 group-hover:translate-x-0.5"
                          strokeWidth={2.2}
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                    <Link
                      href={`/editor?template=${id}`}
                      aria-label={`Use the ${template.name} template`}
                      className="absolute inset-0 z-10 rounded-2xl focus-visible:ring-2 focus-visible:ring-rust/40 focus-visible:ring-inset focus-visible:outline-none"
                    />
                  </div>
                );
              })}
            </div>

            <p className="mt-6 text-[11.5px] text-muted">
              {TEMPLATE_COUNT} layouts in all — from Modern, Corporate, and Institutional to the
              new Minimal ATS, Compact One Page, and Executive Serif designs — are waiting inside
              the editor.
            </p>
          </div>
        </section>

        <section
          id="features"
          aria-labelledby="features-title"
          className="scroll-mt-20 py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto w-full max-w-[1160px] px-4 sm:px-6">
            <div className="max-w-[620px]">
              <Eyebrow>Built for the real thing</Eyebrow>
              <h2
                id="features-title"
                className="mt-3 font-display text-[30px] leading-[1.05] font-bold tracking-[-0.04em] text-ink sm:text-[36px]"
              >
                Serious tools, without the clutter.
              </h2>
              <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
                Everything you need to write, check, and send a CV — and nothing that gets in
                the way of the words.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-line bg-white p-5 transition-colors hover:border-line-strong"
                  >
                    <span className="flex size-9 items-center justify-center rounded-[10px] border border-[#dbeafe] bg-rust-soft text-rust">
                      <Icon className="size-4" strokeWidth={1.9} aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-[13.5px] font-semibold tracking-[-0.01em]">
                      {feature.title}
                    </h3>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
                      {feature.body}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          aria-labelledby="how-it-works-title"
          className="scroll-mt-20 border-y border-line/70 bg-white/60 py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto grid w-full max-w-[1160px] gap-12 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <div>
              <Eyebrow>How it works</Eyebrow>
              <h2
                id="how-it-works-title"
                className="mt-3 font-display text-[30px] leading-[1.05] font-bold tracking-[-0.04em] text-ink sm:text-[36px]"
              >
                Three steps. One polished CV.
              </h2>
              <p className="mt-3 max-w-[380px] text-[13.5px] leading-relaxed text-muted">
                No setup, no onboarding flow, no empty dashboard. Open the editor and start
                writing.
              </p>
              <Link
                href="/editor"
                className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-ink px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#1e293b] focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                Open the editor
                <ArrowRight className="size-3.5" strokeWidth={2.1} aria-hidden="true" />
              </Link>
            </div>

            <ol className="relative space-y-8 border-l border-line pl-8">
              {STEPS.map((step, index) => (
                <li key={step.title} className="relative">
                  <span
                    className="absolute top-0 -left-12 flex size-8 items-center justify-center rounded-full border border-line bg-white font-mono text-[10px] font-semibold text-rust shadow-sm"
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-[14px] font-semibold tracking-[-0.01em]">{step.title}</h3>
                  <p className="mt-1.5 max-w-[520px] text-[12.5px] leading-relaxed text-muted">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section
          id="faq"
          aria-labelledby="faq-title"
          className="scroll-mt-20 py-16 sm:py-20 lg:py-24"
        >
          <div className="mx-auto grid w-full max-w-[1160px] gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <Eyebrow>Good to know</Eyebrow>
              <h2
                id="faq-title"
                className="mt-3 font-display text-[30px] leading-[1.05] font-bold tracking-[-0.04em] text-ink sm:text-[36px]"
              >
                Questions, answered.
              </h2>
              <p className="mt-3 max-w-[340px] text-[13.5px] leading-relaxed text-muted">
                A few straight answers about privacy, exports, and what you get for free.
              </p>
            </div>

            <div className="space-y-3">
              {FAQS.map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-xl border border-line bg-white px-5 py-4 transition-colors open:border-line-strong"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md focus-visible:ring-2 focus-visible:ring-rust/35 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                    <span className="text-[13px] font-semibold tracking-[-0.005em]">
                      {faq.question}
                    </span>
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-line bg-[#f8fafc] text-muted transition-transform duration-200 group-open:rotate-45">
                      <Plus className="size-3" strokeWidth={2.2} aria-hidden="true" />
                    </span>
                  </summary>
                  <p className="mt-3 pr-8 text-[12px] leading-relaxed text-muted">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 pb-16 sm:px-6 sm:pb-20">
          <div className="relative mx-auto max-w-[1160px] overflow-hidden rounded-[28px] bg-ink px-6 py-14 text-center shadow-[0_35px_80px_-45px_rgba(15,23,42,0.6)] sm:px-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-32 left-1/2 size-[420px] -translate-x-1/2 rounded-full bg-rust/25 blur-3xl"
            />
            <div className="relative">
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#93c5fd] uppercase">
                Ready when you are
              </p>
              <h2 className="mt-3 font-display text-[30px] leading-[1.08] font-bold tracking-[-0.04em] text-white sm:text-[38px]">
                Your next role starts with a clearer CV.
              </h2>
              <p className="mx-auto mt-3 max-w-[440px] text-[13px] leading-relaxed text-[#cbd5e1]">
                Open the editor and see your first page take shape in minutes.
              </p>
              <Link
                href="/editor"
                className="mt-7 inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-[13px] font-semibold text-ink transition-colors hover:bg-[#e2e8f0] focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-ink focus-visible:outline-none"
              >
                Open the editor
                <ArrowRight className="size-4" strokeWidth={2} aria-hidden="true" />
              </Link>
              <p className="mt-4 text-[10.5px] text-[#94a3b8]">
                Free · No account · Your data stays in your browser
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto grid w-full max-w-[1160px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_0.6fr_0.6fr]">
          <div>
            <Brand />
            <p className="mt-4 max-w-[340px] text-[12px] leading-relaxed text-muted">
              A free, local-first CV builder with {TEMPLATE_COUNT} editorial templates, live A4 pages,
              and clean PDF or Word exports.
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 text-[10.5px] font-medium text-[#475569]">
              <LockKeyhole className="size-3" strokeWidth={1.9} aria-hidden="true" />
              No accounts. No uploads. No tracking.
            </p>
          </div>
          <div>
            <p className="text-[9.5px] font-semibold tracking-[0.16em] text-muted uppercase">
              Product
            </p>
            <ul className="mt-3 space-y-2 text-[12px] text-ink-soft">
              <li>
                <Link href="/editor" className="transition-colors hover:text-rust">
                  Open editor
                </Link>
              </li>
              <li>
                <Link href="/cover-letter" className="transition-colors hover:text-rust">
                  Cover letter maker
                </Link>
              </li>
              <li>
                <a href="#templates" className="transition-colors hover:text-rust">
                  Templates
                </a>
              </li>
              <li>
                <a href="#features" className="transition-colors hover:text-rust">
                  Features
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="transition-colors hover:text-rust">
                  How it works
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-[9.5px] font-semibold tracking-[0.16em] text-muted uppercase">
              Help
            </p>
            <ul className="mt-3 space-y-2 text-[12px] text-ink-soft">
              <li>
                <a href="#faq" className="transition-colors hover:text-rust">
                  FAQ
                </a>
              </li>
              <li>
                <a href="#faq" className="transition-colors hover:text-rust">
                  Privacy
                </a>
              </li>
              <li>
                <a href="#faq" className="transition-colors hover:text-rust">
                  Data &amp; backups
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-line">
          <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-2 px-4 py-5 text-[10.5px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>© {new Date().getFullYear()} KriCV. Free CV maker.</p>
            <p>Made for the web. Your data stays yours.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
