import type { Metadata } from "next";
import { ResumeEditor } from "@/components/editor/ResumeEditor";

export const metadata: Metadata = {
  title: "CV Editor",
  description:
    "Build, design, and export a professional CV in your browser. Twelve templates, live A4 preview, ATS checks, and PDF or Word export.",
  alternates: { canonical: "/editor" },
};

export default function EditorPage() {
  return <ResumeEditor />;
}
