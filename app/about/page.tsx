import { InfoList, InfoSection, SitePage } from "@/components/site/SitePage";
import { TEMPLATES } from "@/lib/constants";
import { COVER_LETTER_TEMPLATES } from "@/lib/cover-letter";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "About",
  description:
    "Why KriCV is a local-first CV and cover letter maker, what it does, and what it deliberately does not do.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <SitePage
      eyebrow="About KriCV"
      title="A calmer way to build a CV."
      intro="KriCV is a free CV and cover letter maker for people who want good typography, a true-to-size A4 or US Letter preview, and control over their own data — without an account or a subscription."
      updated="14 December 2026"
    >
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
        {[
          { value: String(TEMPLATES.length), label: "CV templates" },
          { value: String(COVER_LETTER_TEMPLATES.length), label: "Letter templates" },
          { value: "0", label: "Accounts" },
          { value: "0", label: "Uploads to us" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white px-4 py-5 text-center">
            <p className="font-display text-[25px] leading-none font-bold tracking-[-0.04em] text-ink">
              {stat.value}
            </p>
            <p className="mt-2 text-[9px] font-semibold tracking-[0.12em] text-muted uppercase">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <InfoSection title="Why local-first">
        <p>
          A CV contains enough personal information already. Sending it to another service should be
          a deliberate choice, not the price of opening an editor. KriCV keeps the document in your
          browser and does the layout, checks, and exports on your device.
        </p>
        <p>
          That choice has trade-offs. There is no cloud sync, no account recovery, and no way for us
          to restore a CV that your browser has cleared. The JSON backup exists for exactly that
          reason.
        </p>
      </InfoSection>

      <InfoSection title="What KriCV does">
        <InfoList
          items={[
            "Renders every template from one structured document, so switching designs never rewrites your content.",
            "Measures the A4 or US Letter page in the browser and paginates the same DOM that print and PDF export use.",
            "Imports a PDF or Word resume locally, with a review step before it becomes a new CV.",
            "Offers a guided cover-letter workflow with matching templates and the same local-first approach.",
            "Exports print-ready PDF, editable Word, and a complete JSON backup.",
            "Runs an ATS keyword check against a job description you paste in.",
            "Checks completeness and flags weak, vague, or repetitive writing entirely on your device.",
            "Offers optional AI rewriting through your own provider key, with review before anything is applied.",
            "Keeps local version history so you can restore an earlier autosave.",
          ]}
        />
      </InfoSection>

      <InfoSection title="What it deliberately does not do">
        <InfoList
          items={[
            "No account, login, or cloud dashboard.",
            "No upload of your CV to a KriCV server.",
            "No analytics, advertising pixels, or third-party tracking scripts.",
            "No AI service by default. The optional rewrite sends only the passage you choose, directly to your own provider, after you press Send.",
            "No claim that any CV is guaranteed to pass an ATS or win an interview.",
          ]}
        />
      </InfoSection>

      <InfoSection title="The design approach">
        <p>
          The templates are data-driven layouts, not screenshots. Each one has its own header,
          density, heading treatment, and skills presentation, but they all consume the same
          document. That is what makes switching lossless and exports predictable.
        </p>
        <p>
          The design system is deliberately quiet: one accent colour, clear hierarchy, and enough
          controls to make the document yours without turning the editor into a design tool.
        </p>
      </InfoSection>

      <InfoSection title="What comes next">
        <p>
          The next priorities are a clearer parser view, job-targeted CV variants, mobile polish, and
          private share links with automatic expiry. Until those links exist, the app will not
          pretend that a local snapshot is a hosted sharing service.
        </p>
        <p>
          If you have a real story about using KriCV, it will only appear on this site with your
          permission. The landing page currently shows transparent placeholders rather than invented
          testimonials.
        </p>
      </InfoSection>
    </SitePage>
  );
}
