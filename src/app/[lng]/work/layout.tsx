import type { Metadata } from "next";
import { Params } from "@/types/common";

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lng } = await params;
  return lng === "en"
    ? { title: "Work experience · Mythos Ma" }
    : { title: "工作经历 · Mythos Ma" };
}

export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return children;
}
