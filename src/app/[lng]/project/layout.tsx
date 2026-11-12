import type { Metadata } from "next";
import { Params } from "@/types/common";

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lng } = await params;
  return lng === "en"
    ? { title: "Projects · Mythos Ma" }
    : { title: "小项目 · Mythos Ma" };
}

export default function ProjectLayout({ children }: { children: React.ReactNode }) {
  return children;
}
