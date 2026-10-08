"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { languages } from "@/app/i18n/config";

export default function LanguageSwitcher({ lng }: { lng: string }) {
  const pathname = usePathname();
  const target = languages.find((item) => item !== lng) ?? lng;

  const pathArray = pathname.split("/");
  if (pathArray.length >= 2 && languages.includes(pathArray[1])) {
    pathArray[1] = target;
  }
  const href = pathArray.join("/") || "/";

  return (
    <Link
      href={href}
      aria-label={`Switch to ${target === "cn" ? "Chinese" : "English"}`}
      className="group flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em]"
    >
      <span className={lng === "cn" ? "text-ink" : "text-ink-faint"}>中</span>
      <span aria-hidden className="text-hairline">
        /
      </span>
      <span className={lng === "en" ? "text-ink" : "text-ink-faint"}>EN</span>
      <span
        aria-hidden
        className="ml-1 h-1.5 w-1.5 border border-ink-faint transition-colors duration-200 group-hover:border-signal"
      />
    </Link>
  );
}
