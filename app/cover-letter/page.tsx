import { CoverLetterMaker } from "@/components/cover-letter/CoverLetterMaker";
import { COVER_LETTER_TEMPLATES } from "@/lib/cover-letter";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Cover Letter Maker",
  description: `Write a tailored cover letter with a guided five-step workflow, ${COVER_LETTER_TEMPLATES.length} distinct templates, a true A4 preview, local writing tools, and PDF or Word export. Free, private, and account-free.`,
  path: "/cover-letter",
});

export default function CoverLetterPage() {
  return <CoverLetterMaker />;
}
