import { InfoList, InfoSection, SitePage } from "@/components/site/SitePage";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Data & backups",
  description:
    "Where KriCV stores your CVs, what clearing browser data does, and how to make a JSON backup before resetting or switching devices.",
  path: "/data-and-backups",
});

export default function DataAndBackupsPage() {
  return (
    <SitePage
      eyebrow="Data safety"
      title="Your data, and how to keep it."
      intro="KriCV stores your work in this browser. That is private by default, but it also means the browser is the only copy. Here is how to protect it."
      updated="14 December 2026"
    >
      <InfoSection title="Where your CVs live">
        <p>
          The CV library, version history, saved job descriptions, cover letters, design settings,
          and backup settings live in this browser&apos;s local storage on this device. A connected
          automatic-backup file handle is kept in this browser&apos;s IndexedDB. AI endpoint, model,
          and remember-key preferences are local too. They are not synced to a server, another
          browser, or another computer.
        </p>
        <p>
          That means opening KriCV in a different browser, a private window, or on another device
          will show a separate library. Use a JSON backup to move work between them.
        </p>
      </InfoSection>

      <InfoSection title="What clearing site data does">
        <p>
          Clearing this site&apos;s cookies and site data deletes the entire local library, history,
          saved jobs, cover letters, AI settings and any remembered key, and the automatic-backup
          connection. There is no server-side copy to restore. The same applies to resetting the
          browser, using a cleanup tool, or letting the browser evict storage under pressure.
        </p>
        <p>
          A backup file you already wrote stays on your disk — clearing browser data only removes
          KriCV&apos;s access to it. Removing a single CV from the library deletes that CV only.
        </p>
      </InfoSection>

      <InfoSection title="Make a JSON backup">
        <InfoList
          items={[
            "Open the CV you want to protect.",
            "Choose Export, then JSON backup for that CV.",
            "Or open Backup & recovery and choose All CVs to download the whole library in one file.",
            "Store the downloaded .json file somewhere you trust — ideally outside the browser's storage.",
            "Before a browser reset, OS reinstall, or device change, download a fresh backup.",
          ]}
        />
        <p>
          The JSON file includes the CV content, sections, template, design settings, formatting, and
          any profile photo. The whole-library file also keeps each CV&apos;s name and settings. AI
          keys and endpoint preferences are not included. JSON is the only export that can be
          restored exactly. PDF and Word files can be imported as a new CV, but they are not
          restorable backups: the original design, photos, and formatting are not preserved.
        </p>
      </InfoSection>

      <InfoSection title="Restore a backup">
        <InfoList
          items={[
            "Open the editor.",
            "Open the more-options menu and choose Import JSON.",
            "Pick a single-CV backup or an all-CV library backup.",
            "Imported CVs are added as new records, so they will not overwrite the CV that is currently open.",
            "Review the content and export a fresh backup if needed.",
          ]}
        />
      </InfoSection>

      <InfoSection title="Import a PDF or Word resume">
        <p>
          Open the editor&apos;s overflow menu and choose Import PDF or Word. PDF.js and mammoth read the
          file in your browser; nothing is uploaded. The review screen shows the detected contact
          details, sections, entries, dates, and skills so you can correct the mapping before adding
          it as a new CV.
        </p>
        <p>
          Importing is heuristic, not a design converter. Scanned or image-only PDFs,
          password-protected files, and legacy .doc files are not supported, and multi-column or
          table-heavy documents may need manual fixes. Importing a PDF or Word file creates a new CV;
          it is not a backup restore.
        </p>
      </InfoSection>

      <InfoSection title="Writing checks and AI rewrite">
        <p>
          The completeness checklist, writing notes, and section tips run locally and do not use the
          network. If you choose the optional AI rewrite, only the summary or entry you selected is
          sent from your browser to the provider you configured, and only after you press Send.
          KriCV does not proxy or log the request.
        </p>
        <p>
          The endpoint, model, and remember-key preference are stored locally. The API key stays in
          this tab&apos;s session storage by default; ticking <strong>Remember this key on this
          device</strong> stores it unencrypted in local storage until you forget it or clear site
          data. API keys and AI preferences are intentionally not included in JSON backups. Clear a
          saved key with <strong>Forget saved settings</strong> in the rewrite dialog.
        </p>
      </InfoSection>

      <InfoSection title="Automatic file backup">
        <p>
          In desktop Chrome and Edge, Backup & recovery can connect a JSON file on your device. After
          each local autosave, KriCV writes the whole library to that file. The browser asks for
          permission the first time and may ask again after a restart. Nothing is uploaded.
        </p>
        <p>
          This is optional and can be turned off at any time. If the browser does not support the
          File System Access API, or you use Safari or Firefox, the manual JSON downloads remain the
          way to keep an external copy.
        </p>
      </InfoSection>

      <InfoSection title="Undo and version history">
        <p>
          The editor toolbar and <kbd>Ctrl</kbd>+<kbd>Z</kbd> undo document changes, with redo on{" "}
          <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd>. Typing is grouped into short steps so one
          undo does not remove a single character.
        </p>
        <p>
          Version history keeps up to fifteen local checkpoints per CV. Restoring a checkpoint first
          saves the version being replaced, and the restore itself can be undone. History lives in the
          same browser as the CV, so clearing site data removes it. Snapshots intentionally omit the
          profile photo to keep them lighter.
        </p>
      </InfoSection>

      <InfoSection title="If saving fails">
        <p>
          Browsers can reject a save when storage is full. KriCV then shows a banner with three
          options: download every CV, free space by pruning old history checkpoints, or retry the
          save. Download the all-CV backup first. If space is still tight, remove unused CVs or large
          profile photos.
        </p>
        <p>
          If saved data cannot be read at all, KriCV preserves the unreadable raw text under a
          separate local key and opens a sample CV instead of silently overwriting it. The recovery
          banner offers that raw copy as a download so you can inspect it or ask for help.
        </p>
      </InfoSection>

      <InfoSection title="Backup reminders">
        <p>
          If no backup has been made after a week, or the last one is more than two weeks old, the
          editor shows a quiet reminder. “Not now” hides it for three days. Completing a JSON or file
          backup clears the reminder. KriCV never blocks editing to force a backup.
        </p>
      </InfoSection>

      <InfoSection title="Snapshots are not backups">
        <p>
          The snapshot tool creates a read-only link or preview. It is not a backup system and
          it is not a private hosting service. A portable snapshot link carries the CV data in the
          URL, so anyone with the link can read it. Use JSON for safekeeping and PDF or Word for
          sending.
        </p>
      </InfoSection>

      <InfoSection title="Storage limits">
        <p>
          Browsers give each site a limited storage quota. Very large photos or many CVs can hit that
          limit. KriCV resizes profile photos and keeps history entries lighter, but it cannot
          guarantee unlimited space. If saving fails, download the all-CV backup immediately, then
          free older history or remove unused CVs and photos.
        </p>
        <p>
          If saved data cannot be read, KriCV keeps the unreadable raw text in a separate local
          backup key and opens a sample CV rather than overwriting it. You can download that raw copy
          from the recovery banner.
        </p>
      </InfoSection>
    </SitePage>
  );
}
