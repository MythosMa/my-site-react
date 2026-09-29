"use client";

import { useTranslation } from "@/app/i18n/client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

import LanguageSwitcher from "@/components/languageSwitcher";

const NAV_ITEMS = [
  { key: "home", href: "home" },
  { key: "work", href: "work" },
  { key: "project", href: "project" },
  { key: "frontend", href: "frontend" },
  { key: "about", href: "about" },
] as const;

const Header = ({ lng }: { lng: string }) => {
  const { t } = useTranslation(lng, "header");
  const pathname = usePathname();
  const [currentPage, setCurrentPage] = useState<string>("home");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const pathnameArray = pathname.split("/");
    setCurrentPage(pathnameArray.length > 2 ? pathnameArray[2] : "home");
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -72, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={[
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled
          ? "glass-panel border-x-0 border-t-0 shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
          : "bg-transparent",
      ].join(" ")}
    >
      <div className="section-shell flex h-16 flex-row items-center">
        <Link
          href={`/${lng}/home`}
          className="group flex items-baseline text-[18px] font-bold tracking-wide text-ink"
        >
          <span className="text-gradient">MYTHOS</span>
          <span className="ml-1.5 text-ink-dim transition-colors group-hover:text-cyan">
            MA
          </span>
        </Link>

        <nav className="ml-auto hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const isCurrent = currentPage === item.key;
            return (
              <Link
                key={item.key}
                href={`/${lng}/${item.href}`}
                className="relative px-4 py-2 text-[14px]"
              >
                <span
                  className={
                    isCurrent
                      ? "font-medium text-ink"
                      : "text-ink-dim transition-colors hover:text-ink"
                  }
                >
                  {t(item.key)}
                </span>
                {isCurrent && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-cyan to-aurora"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center text-ink-dim md:ml-6">
          <LanguageSwitcher lng={lng} />
        </div>
      </div>

      {/* 移动端：横向滚动导航 */}
      <nav className="flex gap-1 overflow-x-auto px-4 pb-2.5 md:hidden">
        {NAV_ITEMS.map((item) => {
          const isCurrent = currentPage === item.key;
          return (
            <Link
              key={item.key}
              href={`/${lng}/${item.href}`}
              className={[
                "shrink-0 rounded-full px-3.5 py-1.5 text-[13px] transition-colors",
                isCurrent
                  ? "bg-cyan/10 font-medium text-cyan"
                  : "text-ink-dim hover:text-ink",
              ].join(" ")}
            >
              {t(item.key)}
            </Link>
          );
        })}
      </nav>
    </motion.header>
  );
};

export default Header;
