import { InfoList, InfoSection, SitePage } from "@/components/site/SitePage";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Privacy",
  description:
    "KriCV is a local-only CV maker. No account, no upload, and no analytics. Your CV stays in your browser until you export it.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <SitePage
      eyebrow="Trust"
      title="Privacy, in plain English."
      intro="KriCV is a local-first tool. You do not create an account, and the CVs and cover letters you write are not uploaded to us."
      updated="13 December 2026"
    >
      <InfoSection title="What stays in your browser">
        <p>
          Your CV library, design settings, version history, saved job descriptions, cover letters,
          and any profile photo you add are stored in this browser&apos;s local storage. They are
          not sent to a KriCV server because this version has no account system and no database.
        </p>
        <InfoList
          items={[
            "CV content, sections, and formatting",
            "Template and design choices",
            "Autosaved version history",
            "Job descriptions saved with the ATS checker",
            "Cover letters and their templates",
            "Profile photos you choose to add",
            "Backup settings, and the handle for any file you connect for automatic backup",
          ]}
        />
        <p>
          Automatic file backup uses the browser&apos;s File System Access API. The chosen file handle
          is kept in this browser&apos;s IndexedDB so the connection can survive a reload. The CV data
          is written only to the file you selected, and only while the feature is turned on.
        </p>
      </InfoSection>

      <InfoSection title="What we do not collect">
        <p>
          This build does not include accounts, analytics, advertising pixels, session recording,
          or a contact form. We do not receive your name, email address, CV text, files, or photos.
        </p>
        <p>
          Like any website, the host that serves these files may process standard request logs such
          as an IP address, browser type, and the page requested. Those logs do not contain the
          contents of your CV, because the contents never leave this browser.
        </p>
      </InfoSection>

      <InfoSection title="When data leaves your browser">
        <InfoList
          items={[
            "When you download a PDF, Word file, or JSON backup, the file is created in your browser and saved to your device.",
            "If you connect automatic file backup, KriCV writes the library JSON to the file you choose. The browser grants that permission, and you can revoke it or turn the feature off at any time. Nothing is uploaded.",
            "When you print, your browser opens its own print dialog. The selected print destination receives the document.",
            "If you create a portable snapshot link, the CV data is encoded into the link itself. Anyone who receives that link can read the data. It is not uploaded to a KriCV server.",
            "If you later choose a private hosted share link, that feature will be opt-in and will explain exactly what is sent before it is used.",
          ]}
        />
      </InfoSection>

      <InfoSection title="Share links are not available yet">
        <p>
          Private share links with automatic expiry are coming soon. The current snapshot tool is a
          local preview link, not a private hosting service. Treat a portable snapshot link like the
          CV itself: anyone who has the link can read the data inside it.
        </p>
      </InfoSection>

      <InfoSection title="Clearing browser data deletes your CVs">
        <p>
          Clearing this site&apos;s cookies and site data removes the entire local CV library,
          history, saved job descriptions, cover letters, and the automatic-backup connection. There
          is no server-side copy to restore. Download a JSON backup before clearing site data,
          resetting your browser, or moving to another device.
        </p>
        <p>
          Browsers may also evict local storage when a device is low on space. KriCV cannot recover
          data that the browser has removed. The JSON backup is the reliable safety net. A backup
          file you already wrote stays on your disk; clearing site data only removes KriCV&apos;s
          access to it.
        </p>
      </InfoSection>

      <InfoSection title="Your choices">
        <p>
          You can delete any CV from the library, remove individual history entries, turn off
          automatic file backup, export a backup, or clear all site data from your browser settings.
          Because there is no account, there is nothing to delete on a server.
        </p>
      </InfoSection>

      <InfoSection title="Changes to this page">
        <p>
          If the app adds a feature that changes how data is handled, this page will be updated
          before that feature is described as available. The date at the top shows the last change.
        </p>
      </InfoSection>
    </SitePage>
  );
}
