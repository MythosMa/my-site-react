"use client";

import Link from "next/link";
import { use } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { useTranslation } from "@/app/i18n/client";
import { Params } from "@/types/common";

const EASE = [0.22, 1, 0.36, 1] as const;

const PARAGRAPH_COUNT = 3;
const TIMELINE_COUNT = 5;
const FACTS_COUNT = 4;

/**
 * 技术栈爆炸图的层。label 是专有名词，两种语言一样，所以不进 locales；
 * 年份区间和说明文案走 about.stack.N.span / .note。
 * 内容以 /works 接口返回的简历为准，简历里没有的不往这儿写。
 */
const STACK = [
  "Java / Android",
  "C++ / Cocos2d-x",
  "React / TypeScript",
  "Vue / TypeScript",
  "Three.js / WebGL",
  "Rust / axum",
];

const About = ({ params }: { params: Params }) => {
  const { lng } = use(params);
  const { t } = useTranslation(lng, "about");
  const reduce = useReducedMotion();

  const paragraphs = Array.from({ length: PARAGRAPH_COUNT }, (_, i) =>
    t(`intro.${i + 1}`)
  );
  const timeline = Array.from({ length: TIMELINE_COUNT }, (_, i) => ({
    period: t(`timeline.${i + 1}.period`),
    role: t(`timeline.${i + 1}.role`),
  }));
  const facts = Array.from({ length: FACTS_COUNT }, (_, i) => ({
    title: t(`facts.${i + 1}.title`),
    description: t(`facts.${i + 1}.description`),
  }));

  const rise = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 22 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "-60px" },
          transition: { duration: 0.6, delay, ease: EASE },
        };

  return (
    <div className="section-shell pt-14 pb-16 md:pt-20">
      {/* ============ 页头 ============ */}
      <div className="flex items-baseline gap-4">
        <span className="font-mono text-[11px] tracking-[0.22em] text-ink-faint">
          SHEET 05 / 05
        </span>
        <span aria-hidden className="rule-leader self-center flex-1" />
      </div>

      <motion.h1
        {...(reduce
          ? {}
          : {
              initial: { opacity: 0, y: 20 },
              animate: { opacity: 1, y: 0 },
              transition: { duration: 0.7, ease: EASE },
            })}
        className="mt-6 font-display text-[34px] leading-[1.1] font-black text-ink md:text-[50px]"
      >
        {t("title")}
      </motion.h1>

      {/* ============ 自述 ============ */}
      <div className="mt-8 flex max-w-[72ch] flex-col gap-5 text-[15px] leading-8 text-ink-dim">
        {paragraphs.map((text, index) => (
          <motion.p key={`intro-${index}`} {...rise(index * 0.09)}>
            {text}
          </motion.p>
        ))}
      </div>

      {/* ============ 技术栈爆炸图 ============ */}
      <motion.section {...rise()} className="mt-16 md:mt-20">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-hairline pb-3">
          <span className="font-mono text-[10px] tracking-[0.2em] text-ink-faint">
            PLATE 01
          </span>
          <h2 className="font-display text-[18px] font-black text-ink md:text-[20px]">
            {t("stackTitle")}
          </h2>
          <span
            aria-hidden
            className="rule-leader hidden flex-1 self-center sm:block"
          />
          <span className="font-mono text-[10px] tracking-[0.2em] text-ink-faint">
            {t("stackNote")}
          </span>
        </div>

        {/* 装配轴线固定在左边，每层往右错开一点，引线把层挂回轴线 */}
        <div className="relative mt-8">
          <span
            aria-hidden
            className="absolute top-2 bottom-2 left-0 border-l border-dotted border-hairline"
          />
          {STACK.map((label, index) => {
            const offset = 10 + index * 10;
            return (
              <motion.div
                key={label}
                {...(reduce
                  ? {}
                  : {
                      initial: { opacity: 0, x: -18 },
                      whileInView: { opacity: 1, x: 0 },
                      viewport: { once: true, margin: "-40px" },
                      transition: {
                        duration: 0.55,
                        delay: index * 0.08,
                        ease: EASE,
                      },
                    })}
                className="group relative py-1.5"
                style={{ paddingLeft: offset }}
              >
                <span
                  aria-hidden
                  className="absolute top-1/2 left-0 border-t border-dotted border-hairline transition-colors duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:border-signal-dim"
                  style={{ width: offset }}
                />
                <span
                  aria-hidden
                  className="absolute top-1/2 h-[5px] w-[5px] -translate-y-1/2 bg-ink-faint transition-colors duration-300 group-hover:bg-signal"
                  style={{ left: -2 }}
                />
                <div className="frame px-4 py-3.5 md:px-5">
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span className="font-mono text-[10px] tracking-[0.2em] text-ink-faint transition-colors duration-300 group-hover:text-signal">
                      L{index + 1}
                    </span>
                    <span className="font-display text-[15px] font-bold text-ink">
                      {label}
                    </span>
                    <span
                      aria-hidden
                      className="rule-leader hidden flex-1 self-center md:block"
                    />
                    <span className="font-mono text-[11px] text-ink-faint">
                      {t(`stack.${index + 1}.span`)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[12px] leading-5 text-ink-dim">
                    {t(`stack.${index + 1}.note`)}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* ============ 轨迹表 ============ */}
      <motion.section {...rise()} className="mt-16 md:mt-20">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-hairline pb-3">
          <span className="font-mono text-[10px] tracking-[0.2em] text-ink-faint">
            PLATE 02
          </span>
          <h2 className="font-display text-[18px] font-black text-ink md:text-[20px]">
            {t("timelineTitle")}
          </h2>
          <span
            aria-hidden
            className="rule-leader hidden flex-1 self-center sm:block"
          />
          <Link
            href={`/${lng}/work`}
            className="font-mono text-[11px] tracking-[0.16em] text-ink-dim transition-colors duration-300 hover:text-signal"
          >
            {t("timelineMore")} ↗
          </Link>
        </div>

        <div className="mt-4">
          {timeline.map((item, index) => (
            <motion.div
              key={item.period}
              {...(reduce
                ? {}
                : {
                    initial: { opacity: 0, x: -14 },
                    whileInView: { opacity: 1, x: 0 },
                    viewport: { once: true, margin: "-40px" },
                    transition: {
                      duration: 0.5,
                      delay: index * 0.07,
                      ease: EASE,
                    },
                  })}
              className="group flex flex-col gap-1 border-b border-hairline-soft py-3.5 transition-colors duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface/70 sm:flex-row sm:items-baseline sm:gap-5"
            >
              <span className="flex shrink-0 items-baseline gap-3 sm:w-[132px]">
                <span className="font-mono text-[10px] text-ink-faint transition-colors duration-300 group-hover:text-signal">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-mono text-[12px] text-ink-dim">
                  {item.period}
                </span>
              </span>
              <span className="text-[14px] leading-6 text-ink">{item.role}</span>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* ============ 旁注 ============ */}
      <motion.section {...rise()} className="mt-16 md:mt-20">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-hairline pb-3">
          <span className="font-mono text-[10px] tracking-[0.2em] text-ink-faint">
            PLATE 03
          </span>
          <h2 className="font-display text-[18px] font-black text-ink md:text-[20px]">
            {t("factsTitle")}
          </h2>
        </div>

        <div className="mt-4">
          {facts.map((fact, index) => (
            <motion.div
              key={fact.title}
              {...(reduce
                ? {}
                : {
                    initial: { opacity: 0, y: 16 },
                    whileInView: { opacity: 1, y: 0 },
                    viewport: { once: true, margin: "-40px" },
                    transition: {
                      duration: 0.5,
                      delay: index * 0.07,
                      ease: EASE,
                    },
                  })}
              className="group border-b border-hairline-soft py-4 transition-colors duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface/70 sm:flex sm:gap-5"
            >
              <span className="font-mono text-[10px] text-ink-faint transition-colors duration-300 group-hover:text-signal sm:w-[132px] sm:shrink-0 sm:pt-1">
                N{String(index + 1).padStart(2, "0")}
              </span>
              <div className="mt-1.5 sm:mt-0 sm:flex-1">
                <h3 className="text-[15px] font-bold text-ink">{fact.title}</h3>
                <p className="mt-1.5 max-w-[64ch] text-[13px] leading-6 text-ink-dim">
                  {fact.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* ============ 联系 ============ */}
      <motion.section {...rise()} className="frame frame-flat mt-16 p-6 md:mt-20 md:p-9">
        <div className="flex items-baseline gap-4 border-b border-hairline-soft pb-3">
          <span className="font-mono text-[10px] tracking-[0.2em] text-ink-faint">
            CONTACT
          </span>
          <span
            aria-hidden
            className="rule-leader hidden flex-1 self-center sm:block"
          />
        </div>

        <h2 className="mt-6 font-display text-[22px] leading-tight font-black text-ink md:text-[26px]">
          {t("contact.title")}
        </h2>
        <p className="mt-3 max-w-[56ch] text-[13px] leading-6 text-ink-dim">
          {t("contact.subtitle")}
        </p>

        <div className="mt-7 border-t border-hairline-soft">
          <a
            href="mailto:mythosmayuan@gmail.com"
            className="group flex items-baseline gap-4 border-b border-hairline-soft py-3.5"
          >
            <span className="w-14 shrink-0 font-mono text-[10px] tracking-[0.2em] text-ink-faint transition-colors duration-300 group-hover:text-signal">
              EMAIL
            </span>
            <span className="text-[14px] text-ink-dim transition-colors duration-300 group-hover:text-signal">
              mythosmayuan@gmail.com
            </span>
            <span
              aria-hidden
              className="rule-leader hidden flex-1 self-center sm:block"
            />
            <span className="font-mono text-[11px] text-ink-faint transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              ↗
            </span>
          </a>
          <a
            href="https://github.com/MythosMa"
            target="_blank"
            rel="noreferrer"
            className="group flex items-baseline gap-4 py-3.5"
          >
            <span className="w-14 shrink-0 font-mono text-[10px] tracking-[0.2em] text-ink-faint transition-colors duration-300 group-hover:text-signal">
              CODE
            </span>
            <span className="text-[14px] text-ink-dim transition-colors duration-300 group-hover:text-signal">
              github.com/MythosMa
            </span>
            <span
              aria-hidden
              className="rule-leader hidden flex-1 self-center sm:block"
            />
            <span className="font-mono text-[11px] text-ink-faint transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              ↗
            </span>
          </a>
        </div>
      </motion.section>
    </div>
  );
};

export default About;
