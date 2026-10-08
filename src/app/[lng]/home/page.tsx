"use client";

import Link from "next/link";
import { use, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { getSubWebApi } from "@/api/subWeb";
import { useTranslation } from "@/app/i18n/client";
import { useRequest } from "@/hooks/useRequest";
import { Params } from "@/types/common";
import { Counter } from "@/components/counter";
import RoleRotator from "@/components/roleRotator";
import SheetDraw from "@/components/sheetDraw";
import Spotlight from "@/components/spotlight";

const ROLES_COUNT = 5;
const EASE = [0.22, 1, 0.36, 1] as const;

const toAbsolute = (url: string) => {
  if (/^https?:\/\//.test(url)) return url;
  return `https://www.mythosma.com${url.startsWith("/") ? "" : "/"}${url}`;
};

const Home = ({ params }: { params: Params }) => {
  const { lng } = use(params);
  const { t } = useTranslation(lng, "home");
  const reduce = useReducedMotion();

  const isFetch = useRef(false);
  const { data, loading, error, fetchData } = useRequest(getSubWebApi, {
    defaultValue: [],
  });

  useEffect(() => {
    if (!isFetch.current) {
      fetchData();
      isFetch.current = true;
    }
  }, [fetchData]);

  const roles = Array.from({ length: ROLES_COUNT }, (_, i) =>
    t(`hero.roles.${i + 1}`)
  );
  /* 数字都能从简历里数出来：13 年（扣掉日本那一年）、15 个商业项目、
     5 门语言（C++/Java/TypeScript/Lua/Rust）、6 家雇主 */
  const stats = [
    { value: 13, suffix: "", label: t("stats.years") },
    { value: 15, suffix: "", label: t("stats.projects") },
    { value: 5, suffix: "", label: t("stats.languages") },
    { value: 6, suffix: "", label: t("stats.companies") },
  ];

  const rise = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 22 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "-60px" },
          transition: { duration: 0.6, delay, ease: EASE },
        };

  /* 大标题逐行从遮罩后面推上来 */
  const lineReveal = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { y: "112%" },
          animate: { y: 0 },
          transition: { duration: 0.9, delay, ease: EASE },
        };

  return (
    <div className="flex flex-col">
      {/* ============ 首屏 ============ */}
      <section className="section-shell flex flex-col pt-14 pb-14 md:min-h-[calc(100svh-58px)] md:justify-center md:pt-10 md:pb-10">
        <div className="flex items-baseline gap-4">
          <span className="font-mono text-[11px] tracking-[0.22em] text-ink-faint">
            SHEET 01 / 05
          </span>
          <motion.span
            aria-hidden
            className="rule-leader self-center flex-1 origin-left"
            {...(reduce ? {} : { initial: { scaleX: 0 }, animate: { scaleX: 1 }, transition: { duration: 1.1, delay: 0.15, ease: EASE } })}
          />
          <span className="font-mono text-[11px] tracking-[0.22em] text-ink-faint">
            2011 / 2026
          </span>
        </div>

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:items-center lg:gap-16">
          <div>
            <h1 className="mt-8 font-display text-[38px] leading-[1.06] font-black tracking-[-0.01em] md:mt-10 md:text-[64px]">
              <span className="block overflow-hidden pb-[0.08em]">
                <motion.span {...lineReveal(0.05)} className="block text-ink">
                  {t("hero.title1")}
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-[0.08em]">
                <motion.span {...lineReveal(0.16)} className="block text-ink-dim">
                  {t("hero.title2")}
                </motion.span>
              </span>
            </h1>

            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="font-mono text-[10px] tracking-[0.2em] text-ink-faint">
                {t("hero.roleLabel")}
              </span>
              <span aria-hidden className="rule-leader hidden w-14 self-center sm:block" />
              <span className="font-display text-[17px] font-bold md:text-[20px]">
                <RoleRotator roles={roles} reduce={!!reduce} />
              </span>
            </div>

            <motion.p
              {...(reduce
                ? {}
                : {
                    initial: { opacity: 0, y: 16 },
                    animate: { opacity: 1, y: 0 },
                    transition: { duration: 0.7, delay: 0.3, ease: EASE },
                  })}
              className="mt-7 max-w-[58ch] text-[15px] leading-7 text-ink-dim"
            >
              {t("hero.description")}
            </motion.p>

            <motion.div
              {...(reduce
                ? {}
                : {
                    initial: { opacity: 0, y: 16 },
                    animate: { opacity: 1, y: 0 },
                    transition: { duration: 0.7, delay: 0.4, ease: EASE },
                  })}
              className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4"
            >
              <Link href={`/${lng}/work`} className="frame group px-6 py-3">
                <span className="flex items-center gap-3 text-[14px] text-ink">
                  <span aria-hidden className="reg-cross text-signal" />
                  {t("hero.cta1")}
                  <span
                    aria-hidden
                    className="text-signal transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                  >
                    →
                  </span>
                </span>
              </Link>
              <Link
                href={`/${lng}/project`}
                className="border-b border-dotted border-ink-faint pb-1 text-[14px] text-ink-dim transition-colors duration-300 hover:border-solid hover:border-signal hover:text-signal"
              >
                {t("hero.cta2")}
              </Link>
            </motion.div>
          </div>

          <SheetDraw
            reduce={!!reduce}
            label={t("hero.plate.label")}
            caption={t("hero.plate.caption")}
            className="w-full max-w-[320px] sm:max-w-[380px] lg:max-w-none"
          />
        </div>

        <div className="mt-14 hidden items-center gap-4 md:mt-auto md:flex md:pt-16">
          <span aria-hidden className="scroll-cue" />
          <span className="font-mono text-[10px] tracking-[0.2em] text-ink-faint">
            SCROLL
          </span>
        </div>
      </section>

      {/* ============ 身份清单：像图纸的零件表 ============ */}
      <section className="section-shell mt-6 md:mt-0">
        <ul className="grid grid-cols-2 border-t border-l border-hairline md:grid-cols-5 md:border-b">
          {roles.map((role, index) => (
            <motion.li
              key={role}
              {...rise(index * 0.07)}
              className="group border-r border-b border-hairline-soft px-4 py-4 transition-colors duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-2 last:col-span-2 md:border-b-0 md:last:col-span-1"
            >
              <span className="block font-mono text-[10px] tracking-[0.2em] text-ink-faint transition-colors duration-300 group-hover:text-signal">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="mt-2 block text-[13px] leading-5 text-ink-dim transition-colors duration-300 group-hover:text-ink">
                {role}
              </span>
            </motion.li>
          ))}
        </ul>
      </section>

      {/* ============ 数字一览 ============ */}
      <section className="section-shell mt-20 md:mt-28">
        <div className="grid grid-cols-2 border-t border-l border-hairline-soft md:grid-cols-4">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              {...rise(index * 0.08)}
              className="group border-r border-b border-hairline-soft px-4 py-6 transition-colors duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-2 md:px-6"
            >
              <span className="font-mono text-[10px] tracking-[0.2em] text-ink-faint transition-colors duration-300 group-hover:text-signal">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="mt-3 block font-display text-[40px] leading-none font-black text-ink md:text-[54px]">
                <Counter
                  value={stat.value}
                  suffix={stat.suffix}
                  className="font-display text-ink"
                />
              </span>
              <span className="mt-3 block text-[12px] text-ink-dim">
                {stat.label}
              </span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ============ 小项目入口 ============ */}
      <section className="section-shell mt-20 pb-16 md:mt-28">
        <motion.div {...rise()}>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
            <h2 className="font-display text-[22px] font-black text-ink md:text-[26px]">
              {t("projects.title")}
            </h2>
            <span
              aria-hidden
              className="rule-leader hidden flex-1 self-center sm:block"
            />
            <Link
              href={`/${lng}/project`}
              className="font-mono text-[11px] tracking-[0.18em] text-ink-dim transition-colors duration-300 hover:text-signal"
            >
              {t("projects.more")} ↗
            </Link>
          </div>
          <p className="mt-3 max-w-[62ch] text-[13px] leading-6 text-ink-faint">
            {t("projects.tip")}
          </p>
        </motion.div>

        <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {loading && data.length === 0
            ? Array.from({ length: 3 }, (_, index) => (
                <div
                  key={`skeleton-${index}`}
                  className="frame frame-flat frame-hidden-edge h-[132px] p-5"
                >
                  <span className="block font-mono text-[10px] tracking-[0.2em] text-ink-faint">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
              ))
            : data.map((item, index) => (
                <motion.div
                  key={item.id}
                  className="h-full"
                  {...rise(index * 0.07)}
                >
                  <Spotlight className="h-full">
                    <Link
                      href={toAbsolute(item.url)}
                      target="_blank"
                      rel="noreferrer"
                      className="frame group flex h-full flex-col p-5"
                    >
                      <span className="block font-mono text-[10px] tracking-[0.2em] text-ink-faint transition-colors duration-300 group-hover:text-signal">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="mt-4 block text-[15px] text-ink">
                        {item.name}
                      </span>
                      {item.tags && item.tags.length > 0 && (
                        <span className="mt-2 block font-mono text-[11px] text-ink-faint">
                          {item.tags.join(" / ")}
                        </span>
                      )}
                      <span className="mt-auto flex items-center gap-3 pt-5 font-mono text-[11px] tracking-[0.16em] text-ink-faint transition-colors duration-300 group-hover:text-signal">
                        {t("projects.open")}
                        <span
                          aria-hidden
                          className="rule-leader flex-1 self-center"
                        />
                        <span className="transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                          ↗
                        </span>
                      </span>
                    </Link>
                  </Spotlight>
                </motion.div>
              ))}

          {!loading && data.length === 0 && (
            <div className="frame frame-flat frame-hidden-edge col-span-full p-8">
              <p className="font-mono text-[12px] text-ink-faint">
                {error ? t("projects.error") : t("projects.empty")}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
