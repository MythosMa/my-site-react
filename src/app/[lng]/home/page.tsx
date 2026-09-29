"use client";

import { getSubWebApi } from "@/api/subWeb";
import { useTranslation } from "@/app/i18n/client";
import { useRequest } from "@/hooks/useRequest";
import { Params } from "@/types/common";
import Link from "next/link";
import { useEffect, useRef, useState, use } from "react";
import { motion } from "framer-motion";
import { Counter } from "@/components/counter";

const ROLES_COUNT = 5;

const easeOut = [0.22, 1, 0.36, 1] as const;

const Typewriter = ({ words }: { words: string[] }) => {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = words[index % words.length];
    if (!deleting && text === current) {
      const timer = setTimeout(() => setDeleting(true), 1800);
      return () => clearTimeout(timer);
    }
    if (deleting && text === "") {
      const timer = setTimeout(() => {
        setDeleting(false);
        setIndex((i) => (i + 1) % words.length);
      }, 320);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(
      () => {
        setText(
          deleting
            ? current.slice(0, text.length - 1)
            : current.slice(0, text.length + 1)
        );
      },
      deleting ? 40 : 110
    );
    return () => clearTimeout(timer);
  }, [text, deleting, index, words]);

  return (
    <span className="font-mono text-accent">
      {text}
      <span className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[0.15em] animate-pulse bg-accent" />
    </span>
  );
};

const toAbsolute = (url: string) => {
  if (/^https?:\/\//.test(url)) return url;
  return `https://www.mythosma.com${url.startsWith("/") ? "" : "/"}${url}`;
};

const Home = ({ params }: { params: Params }) => {
  const { lng } = use(params);
  const { t } = useTranslation(lng, "home");

  const isFetch = useRef(false);
  const { data, fetchData } = useRequest(getSubWebApi, { defaultValue: [] });

  useEffect(() => {
    if (!isFetch.current) {
      fetchData();
      isFetch.current = true;
    }
  }, [fetchData]);

  const roles = Array.from({ length: ROLES_COUNT }, (_, i) =>
    t(`hero.roles.${i + 1}`)
  );
  const stats = [
    { value: 13, suffix: "+", label: t("stats.years") },
    { value: 20, suffix: "+", label: t("stats.projects") },
    { value: 7, suffix: "", label: t("stats.languages") },
    { value: 6, suffix: "", label: t("stats.industries") },
  ];

  return (
    <div className="flex flex-col">
      {/* ============ Hero ============ */}
      <section className="section-shell flex min-h-[calc(100vh-4rem)] flex-col justify-center pt-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: easeOut }}
          className="flex items-center gap-3"
        >
          <span className="h-[1px] w-10 bg-gradient-to-r from-transparent to-accent" />
          <span className="font-mono text-[13px] tracking-[0.3em] text-ink-dim uppercase">
            {t("hero.eyebrow")}
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: easeOut }}
          className="mt-6 text-[36px] leading-[1.15] font-extrabold md:text-[64px]"
        >
          <span className="block text-ink">{t("hero.title1")}</span>
          <span className="text-gradient block">{t("hero.title2")}</span>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-6 text-[18px] text-ink-dim md:text-[22px]"
        >
          <span className="font-mono text-ink-faint">{"> "}</span>
          <Typewriter words={roles} />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.45, ease: easeOut }}
          className="mt-8 max-w-[640px] text-[15px] leading-7 text-ink-dim md:text-[16px]"
        >
          {t("hero.description")}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6, ease: easeOut }}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <Link
            href={`/${lng}/work`}
            className="rounded-full bg-gradient-to-r from-accent to-accent-bright px-7 py-3 text-[15px] font-semibold text-void transition-transform duration-300 hover:scale-105 hover:shadow-[0_0_28px_rgba(111,168,160,0.45)]"
          >
            {t("hero.cta1")}
          </Link>
          <Link
            href={`/${lng}/project`}
            className="glass-panel rounded-full px-7 py-3 text-[15px] font-medium text-ink transition-all duration-300 hover:border-accent/60 hover:text-accent"
          >
            {t("hero.cta2")}
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 1 }}
          className="mt-16 flex items-center gap-3 text-ink-faint"
        >
          <motion.span
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="flex h-9 w-5 items-start justify-center rounded-full border border-ink-faint/50 p-1"
          >
            <span className="h-2 w-[3px] rounded-full bg-accent" />
          </motion.span>
          <span className="font-mono text-[11px] tracking-[0.25em] uppercase">
            Scroll
          </span>
        </motion.div>
      </section>

      {/* ============ 数字一览 ============ */}
      <section className="section-shell py-20">
        <div className="glass-panel grid grid-cols-2 gap-y-10 rounded-2xl px-8 py-10 md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center">
              <span className="text-[40px] font-extrabold md:text-[52px]">
                <Counter value={stat.value} suffix={stat.suffix} />
              </span>
              <span className="mt-2 text-[13px] tracking-wider text-ink-dim">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ============ 小项目入口 ============ */}
      <section className="section-shell pb-10">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[24px] font-bold text-ink md:text-[28px]">
            {t("projects.title")}
          </h2>
          <Link
            href={`/${lng}/project`}
            className="font-mono text-[13px] text-ink-dim transition-colors hover:text-accent"
          >
            {t("projects.more")} →
          </Link>
        </div>
        <p className="mt-2 text-[14px] text-ink-dim">{t("projects.tip")}</p>

        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-5">
          {data.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: index * 0.06, ease: easeOut }}
            >
              <Link
                href={toAbsolute(item.url)}
                target="_blank"
                className="glass-panel group flex h-full flex-col rounded-xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-accent/50 hover:shadow-[0_8px_32px_rgba(111,168,160,0.15)]"
              >
                <span className="font-mono text-[11px] text-ink-faint transition-colors group-hover:text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="mt-3 text-[16px] font-semibold text-ink transition-colors group-hover:text-accent">
                  {item.name}
                </span>
                <span className="mt-auto pt-4 text-[12px] text-ink-faint opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  {t("projects.open")} ↗
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
