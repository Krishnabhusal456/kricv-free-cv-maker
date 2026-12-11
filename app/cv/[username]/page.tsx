import type { Metadata } from "next";
import { CVSharePage } from "@/components/share/CVSharePage";

export const metadata: Metadata = {
  title: "Shared resume",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function SharedResumePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  return <CVSharePage slug={username} />;
}
