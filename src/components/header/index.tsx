"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useScroll, useReducedMotion } from "framer-motion";

import { useTranslation } from "@/app/i18n/client";
import LanguageSwitcher from "@/components/languageSwitcher";

const EASE = [0.22, 1, 0.36, 1] as const;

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
  const reduce = useReducedMotion();
  const currentPage = pathname.split("/")[2] || "home";
  const { scrollYProgress } = useScroll();

  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-void/85 backdrop-blur-[2px]">
      <div className="section-shell flex h-[58px] items-center gap-8">
        <Link
          href={`/${lng}/home`}
          className="group shrink-0 font-display text-[16px] leading-none font-black tracking-[0.02em] text-ink uppercase"
        >
          Mythos&nbsp;Ma
          <span
            aria-hidden
            className="mt-1.5 block h-px w-full origin-left scale-x-0 bg-signal transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
          />
        </Link>

        {/* 桌面导航：下划线用 layoutId 在条目之间滑动；未选中项 hover 时是点线 */}
        <nav className="ml-auto hidden items-stretch self-stretch md:flex">
          {NAV_ITEMS.map((item, index) => {
            const isCurrent = currentPage === item.key;
            return (
              <Link
                key={item.key}
                href={`/${lng}/${item.href}`}
                aria-current={isCurrent ? "page" : undefined}
                className="group relative flex items-center gap-2 self-stretch px-4 first:pl-0"
              >
                <span
                  className={[
                    "font-mono text-[10px] transition-colors duration-300",
                    isCurrent
                      ? "text-signal"
                      : "text-ink-faint group-hover:text-ink-dim",
                  ].join(" ")}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  className={[
                    "text-[13px] transition-colors duration-300",
                    isCurrent
                      ? "text-ink"
                      : "text-ink-dim group-hover:text-ink",
                  ].join(" ")}
                >
                  {t(item.key)}
                </span>
                {isCurrent ? (
                  <motion.span
                    aria-hidden
                    layoutId={reduce ? undefined : "nav-underline"}
                    transition={{ duration: 0.45, ease: EASE }}
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-signal"
                  />
                ) : (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-0 border-b border-dotted border-ink-faint opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center border-l border-hairline pl-4 md:ml-0 md:pl-5">
          <LanguageSwitcher lng={lng} />
        </div>
      </div>

      {/* 移动端：横向滚动导航，选中项用实线底边 */}
      <nav className="flex gap-5 overflow-x-auto border-t border-hairline-soft px-5 md:hidden">
        {NAV_ITEMS.map((item, index) => {
          const isCurrent = currentPage === item.key;
          return (
            <Link
              key={item.key}
              href={`/${lng}/${item.href}`}
              aria-current={isCurrent ? "page" : undefined}
              className="flex shrink-0 items-center gap-1.5 border-b py-2.5 transition-colors duration-300"
              style={{
                borderStyle: isCurrent ? "solid" : "dotted",
                borderColor: isCurrent
                  ? "var(--color-signal)"
                  : "transparent",
              }}
            >
              <span
                className={[
                  "font-mono text-[10px]",
                  isCurrent ? "text-signal" : "text-ink-faint",
                ].join(" ")}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span
                className={[
                  "text-[13px] whitespace-nowrap",
                  isCurrent ? "text-ink" : "text-ink-dim",
                ].join(" ")}
              >
                {t(item.key)}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* 阅读进度：直接映射 scrollYProgress，不是自主动画，减少动效下也保留 */}
      <motion.div
        aria-hidden
        style={{ scaleX: scrollYProgress }}
        className="absolute inset-x-0 -bottom-px h-px origin-left bg-signal/70"
      />
    </header>
  );
};

export default Header;
