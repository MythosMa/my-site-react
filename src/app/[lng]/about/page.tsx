"use client";

import { use } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AcademicCapIcon,
  GlobeAsiaAustraliaIcon,
  PuzzlePieceIcon,
  ServerStackIcon,
} from "@heroicons/react/24/outline";
import { useTranslation } from "@/app/i18n/client";
import { Params } from "@/types/common";
import { Counter } from "@/components/counter";

const easeOut = [0.22, 1, 0.36, 1] as const;

const FACTS_COUNT = 4;
const PARAGRAPH_COUNT = 3;
const TIMELINE_COUNT = 5;

/** 与 locales 里 facts.1~4 一一对应：日本 / 讲师 / Rust 后端 / 游戏 */
const FACT_ICONS = [
  GlobeAsiaAustraliaIcon,
  AcademicCapIcon,
  ServerStackIcon,
  PuzzlePieceIcon,
];

const About = ({ params }: { params: Params }) => {
  const { lng } = use(params);
  const { t } = useTranslation(lng, "about");

  const paragraphs = Array.from({ length: PARAGRAPH_COUNT }, (_, i) =>
    t(`intro.${i + 1}`)
  );
  const facts = Array.from({ length: FACTS_COUNT }, (_, i) => ({
    Icon: FACT_ICONS[i],
    title: t(`facts.${i + 1}.title`),
    description: t(`facts.${i + 1}.description`),
  }));
  const timeline = Array.from({ length: TIMELINE_COUNT }, (_, i) => ({
    period: t(`timeline.${i + 1}.period`),
    role: t(`timeline.${i + 1}.role`),
  }));
  const stats = [
    { value: 13, suffix: "+", label: t("stats.years") },
    { value: 20, suffix: "+", label: t("stats.projects") },
    { value: 7, suffix: "", label: t("stats.languages") },
    { value: 2, suffix: "", label: t("stats.blogs") },
  ];

  return (
    <div className="section-shell pb-16">
      {/* ============ 页头 ============ */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: easeOut }}
        className="pt-16 md:pt-20"
      >
        <div className="flex items-center gap-3">
          <span className="h-[1px] w-10 bg-gradient-to-r from-transparent to-accent" />
          <span className="font-mono text-[13px] tracking-[0.3em] text-ink-dim uppercase">
            {t("eyebrow")}
          </span>
        </div>
        <h1 className="mt-4 text-[36px] font-extrabold md:text-[52px]">
          <span className="text-gradient">{t("title")}</span>
        </h1>
      </motion.div>

      {/* ============ 自述 ============ */}
      <div className="mt-12 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: easeOut }}
          className="flex flex-col gap-5 text-[15px] leading-8 text-ink-dim"
        >
          {paragraphs.map((text, index) => (
            <p key={index}>
              {index === 0 && (
                <span className="mr-2 font-mono text-accent">{"// "}</span>
              )}
              {text}
            </p>
          ))}
        </motion.div>

        {/* 数字一览 */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: easeOut }}
          className="glass-panel grid h-fit grid-cols-2 gap-8 rounded-2xl p-8"
        >
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col">
              <span className="text-[36px] font-extrabold">
                <Counter value={stat.value} suffix={stat.suffix} />
              </span>
              <span className="mt-1 text-[12px] tracking-wider text-ink-dim">
                {stat.label}
              </span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* ============ 轨迹速览 ============ */}
      <section className="mt-20">
        <h2 className="flex items-center gap-3 text-[20px] font-bold text-ink">
          <span className="h-4 w-[3px] rounded-full bg-gradient-to-b from-accent to-accent-bright/40" />
          {t("timelineTitle")}
        </h2>
        <div className="mt-8 border-l border-hairline pl-6">
          {timeline.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: index * 0.08, ease: easeOut }}
              className="relative mb-8 last:mb-0"
            >
              <span className="absolute top-1.5 -left-[31px] h-2.5 w-2.5 rounded-full border border-accent bg-void" />
              <div className="font-mono text-[12px] tracking-wider text-accent">
                {item.period}
              </div>
              <div className="mt-1 text-[15px] text-ink">{item.role}</div>
            </motion.div>
          ))}
        </div>
        <Link
          href={`/${lng}/work`}
          className="mt-6 inline-block font-mono text-[13px] text-ink-dim transition-colors hover:text-accent"
        >
          {t("timelineMore")} →
        </Link>
      </section>

      {/* ============ 彩蛋事实 ============ */}
      <section className="mt-20">
        <h2 className="flex items-center gap-3 text-[20px] font-bold text-ink">
          <span className="h-4 w-[3px] rounded-full bg-gradient-to-b from-sand to-sand/40" />
          {t("factsTitle")}
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {facts.map(({ Icon, title, description }, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.55, delay: index * 0.08, ease: easeOut }}
              className="glass-panel group rounded-2xl p-7 transition-all duration-300 hover:-translate-y-1 hover:border-sand/40"
            >
              <span className="block text-sand/70 transition-colors duration-300 group-hover:text-sand">
                <Icon className="h-7 w-7" />
              </span>
              <h3 className="mt-5 text-[17px] font-bold text-ink transition-colors group-hover:text-sand">
                {title}
              </h3>
              <p className="mt-2 text-[13px] leading-6 text-ink-dim">
                {description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ============ 联系我 ============ */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.7, ease: easeOut }}
        className="glass-panel relative mt-20 overflow-hidden rounded-2xl p-10 text-center"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(ellipse 60% 90% at 50% 110%, rgba(111,168,160,0.14), transparent 70%)",
          }}
        />
        <h2 className="relative text-[26px] font-extrabold text-ink md:text-[32px]">
          {t("contact.title")}
        </h2>
        <p className="relative mx-auto mt-3 max-w-[480px] text-[14px] leading-7 text-ink-dim">
          {t("contact.subtitle")}
        </p>
        <div className="relative mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="https://github.com/MythosMa"
            target="_blank"
            className="rounded-full bg-gradient-to-r from-accent to-accent-bright px-7 py-3 text-[14px] font-semibold text-void transition-transform duration-300 hover:scale-105"
          >
            GitHub
          </Link>
          <Link
            href="mailto:mythosmayuan@gmail.com"
            className="glass-panel rounded-full px-7 py-3 text-[14px] font-medium text-ink transition-all duration-300 hover:border-accent/60 hover:text-accent"
          >
            {t("contact.email")}
          </Link>
        </div>
      </motion.section>
    </div>
  );
};

export default About;
