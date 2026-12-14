import { InfoList, InfoSection, SitePage } from "@/components/site/SitePage";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Terms",
  description:
    "Plain-English terms for using KriCV, a free local-first CV and cover letter maker. You own your content; no account is required.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <SitePage
      eyebrow="The short version"
      title="Terms, without the fog."
      intro="KriCV is free to use. You own the content you write, and you are responsible for how you use it. These terms describe the practical limits of a local-first app with an optional, bring-your-own-key AI tool."
      updated="14 December 2026"
    >
      <InfoSection title="The service">
        <p>
          KriCV is a browser-based CV and cover letter builder. It is provided free of charge, with
          no account, subscription, or paid tier. You may use it for personal and professional job
          applications.
        </p>
      </InfoSection>

      <InfoSection title="Your content">
        <p>
          You keep ownership of everything you write and upload. You are responsible for making sure
          your CV, cover letter, photo, and other content are accurate and that you have the right to
          use them.
        </p>
        <p>
          Do not use KriCV to impersonate someone, invent credentials, or misrepresent experience.
          The app cannot verify your claims, and a polished document is not a substitute for an
          honest one.
        </p>
      </InfoSection>

      <InfoSection title="Local storage and backups">
        <InfoList
          items={[
            "Your work is stored in this browser on this device. It is not backed up to a server.",
            "AI endpoint, model, and remember-key preferences are also stored in this browser. An AI key is session-only unless you ask to remember it.",
            "Clearing site data, resetting the browser, or using a different browser or device can remove or hide your work.",
            "Browsers may evict local storage under storage pressure.",
            "Download a JSON backup regularly. JSON is the only export that restores a CV exactly; PDF and Word files can be imported as new CVs, but they do not preserve the original layout or restore a backup.",
          ]}
        />
      </InfoSection>

      <InfoSection title="Exports and snapshot links">
        <p>
          PDF export uses your browser&apos;s print dialog. Word and JSON files are generated in your
          browser. Imported PDF or Word files are read locally and are not uploaded. You are
          responsible for reviewing the final file before sending it.
        </p>
        <p>
          The current snapshot tool can create a link that carries your CV data in the URL. Anyone
          with that link can read the data. Private share links with automatic expiry are coming
          soon and will be described separately before they are available.
        </p>
      </InfoSection>

      <InfoSection title="Optional AI rewrite">
        <p>
          The AI rewrite is off unless you configure an OpenAI-compatible endpoint, add your own API
          key, choose a passage, and press Send. At that point the selected passage leaves your
          browser and goes directly to the provider you named. KriCV does not proxy or log the
          request, and the provider&apos;s terms, privacy policy, and data-retention practices apply.
        </p>
        <p>
          You are responsible for the key, the provider account, and any content you send. Do not
          send confidential material that you are not allowed to share. AI output can be inaccurate,
          biased, or invented; review every rewrite and check names, numbers, tools, and claims
          before applying it. Applying a rewrite does not transfer ownership or guarantee accuracy.
        </p>
      </InfoSection>

      <InfoSection title="No guarantees">
        <p>
          KriCV is provided “as is” and “as available”. We do not guarantee that the app will be
          uninterrupted, error-free, or compatible with every browser, printer, or applicant
          tracking system. The ATS checker and writing coach are heuristics, not promises of passing
          a screening. AI rewrites are not fact-checked by KriCV.
        </p>
        <p>
          We do not guarantee job interviews, offers, or any particular hiring outcome. Always review
          your CV and cover letter before you send them.
        </p>
      </InfoSection>

      <InfoSection title="Acceptable use">
        <InfoList
          items={[
            "Do not use the app to break the law or violate someone else's rights.",
            "Do not attempt to disrupt the site or interfere with other people's use of it.",
            "Do not use the app to send spam, harassment, or deliberately misleading applications.",
            "Do not remove ownership or licence notices from third-party assets where they apply.",
          ]}
        />
      </InfoSection>

      <InfoSection title="Availability and changes">
        <p>
          Features may be added, changed, or removed. Because there is no account and no server-side
          copy of your work, we cannot restore data that you have deleted or that your browser has
          cleared. If a change affects data handling, the privacy page and this page will be updated.
        </p>
      </InfoSection>

      <InfoSection title="Liability">
        <p>
          To the extent permitted by law, KriCV is not liable for lost data, lost opportunities,
          hiring decisions, or indirect damages arising from your use of the app. Nothing here
          limits rights that cannot be limited by law.
        </p>
      </InfoSection>

      <InfoSection title="A note on this page">
        <p>
          These terms are written in plain English to match the rest of the product. They are not a
          substitute for legal advice. If you deploy KriCV commercially, have the terms reviewed for
          your jurisdiction.
        </p>
      </InfoSection>
    </SitePage>
  );
}
