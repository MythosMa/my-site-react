import type { Metadata } from "next";
import { Params } from "@/types/common";

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lng } = await params;
  return lng === "en"
    ? { title: "Frontend effects · Mythos Ma" }
    : { title: "前端特效练习 · Mythos Ma" };
}

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  return children;
}
