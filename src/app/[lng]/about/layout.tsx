import type { Metadata } from "next";
import { Params } from "@/types/common";

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lng } = await params;
  return lng === "en"
    ? { title: "About · Mythos Ma" }
    : { title: "关于我 · Mythos Ma" };
}

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
