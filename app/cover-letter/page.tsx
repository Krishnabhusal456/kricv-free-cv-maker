import type { Metadata } from "next";
import { CoverLetterMaker } from "@/components/cover-letter/CoverLetterMaker";

export const metadata: Metadata = {
  title: "Cover Letter Maker",
  description:
    "Write a tailored cover letter with a guided five-step workflow, five distinct templates, a true A4 preview, local writing tools, and PDF or Word export. Free, private, and account-free.",
  alternates: { canonical: "/cover-letter" },
};

export default function CoverLetterPage() {
  return <CoverLetterMaker />;
}
