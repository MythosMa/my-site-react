"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./index.module.scss";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "github-markdown-css";
import { motion } from "framer-motion";
import { useTranslation } from "@/app/i18n/client";
import { Params } from "@/types/common";
import { use } from "react";
import { useRequest } from "@/hooks/useRequest";
import {
  getWordCloudsApi,
  getWorksApi,
  WordCloudDTO,
  WorkDTO,
} from "@/api/work";

const easeOut = [0.22, 1, 0.36, 1] as const;

const INTERLUDE_KEYWORDS = ["日本", "流浪"];

const isInterlude = (work: WorkDTO) =>
  INTERLUDE_KEYWORDS.some((kw) => work.description.includes(kw));

const skillTier = (value: number) => {
  if (value >= 300) return "text-[18px] font-bold text-ink";
  if (value >= 220) return "text-[15px] font-semibold text-ink-dim";
  return "text-[13px] text-ink-faint";
};

const SkillField = ({ words }: { words: WordCloudDTO[] }) => {
  const sorted = useMemo(
    () => [...words].sort((a, b) => b.value - a.value),
    [words]
  );
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-3">
      {sorted.map((word, index) => (
        <motion.span
          key={word.text}
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{
            duration: 0.4,
            delay: Math.min(index * 0.02, 0.8),
            ease: easeOut,
          }}
          className={`${skillTier(word.value)} transition-colors duration-300 hover:text-accent`}
        >
          {word.text}
        </motion.span>
      ))}
    </div>
  );
};

const Work = ({ params }: { params: Params }) => {
  const { lng } = use(params);
  const { t } = useTranslation(lng, "work");

  const isWordCloudFetch = useRef(false);
  const { data: wordCloudDatas, fetchData: fetchWordClouds } = useRequest<
    WordCloudDTO[]
  >(getWordCloudsApi, { defaultValue: [] });

  useEffect(() => {
    if (!isWordCloudFetch.current) {
      fetchWordClouds();
      isWordCloudFetch.current = true;
    }
  }, [fetchWordClouds]);

  const isWorkFetch = useRef(false);
  const { data: workDatas, fetchData: fetchWorks } = useRequest<WorkDTO[]>(
    getWorksApi,
    { defaultValue: [] }
  );

  useEffect(() => {
    if (!isWorkFetch.current) {
      fetchWorks();
      isWorkFetch.current = true;
    }
  }, [fetchWorks]);

  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = sectionRefs.current.indexOf(
              entry.target as HTMLElement
            );
            if (index >= 0) setActiveIndex(index);
          }
        });
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );
    sectionRefs.current.forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, [workDatas]);

  const scrollToChapter = (index: number) => {
    sectionRefs.current[index]?.scrollIntoView({ behavior: "smooth" });
  };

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
        <p className="mt-4 max-w-[620px] text-[15px] leading-7 text-ink-dim">
          {t("subtitle")}
        </p>
      </motion.div>

      {/* ============ 技能星图 ============ */}
      {wordCloudDatas.length > 0 && (
        <motion.section
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8 }}
          className="glass-panel mt-12 rounded-2xl p-8"
        >
          <h2 className="font-mono text-[13px] tracking-[0.25em] text-ink-dim uppercase">
            {t("skills")}
          </h2>
          <div className="mt-6">
            <SkillField words={wordCloudDatas} />
          </div>
        </motion.section>
      )}

      {/* ============ 章节时间线 ============ */}
      <div className="mt-16 flex gap-10">
        {/* 左侧粘性章节导航 */}
        <nav className="sticky top-28 hidden h-fit w-44 shrink-0 md:block">
          <div className="relative border-l border-hairline pl-5">
            {workDatas.map((item, index) => {
              const active = index === activeIndex;
              return (
                <button
                  key={item.year}
                  onClick={() => scrollToChapter(index)}
                  className="relative mb-6 block cursor-pointer text-left"
                >
                  <span
                    className={[
                      "absolute top-1.5 -left-[25px] h-2.5 w-2.5 rounded-full border transition-all duration-300",
                      active
                        ? "scale-125 border-accent bg-accent shadow-[0_0_12px_rgba(111,168,160,0.8)]"
                        : "border-ink-faint bg-void",
                    ].join(" ")}
                  />
                  <span
                    className={[
                      "block font-mono text-[13px] transition-colors duration-300",
                      active ? "text-accent" : "text-ink-faint hover:text-ink-dim",
                    ].join(" ")}
                  >
                    {item.year}
                  </span>
                  {isInterlude(item) && (
                    <span className="mt-1 block text-[11px] text-sand/80">
                      ✦ {t("interlude")}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* 右侧章节卡片 */}
        <div className="min-w-0 flex-1">
          {workDatas.map((item, index) => {
            const interlude = isInterlude(item);
            return (
              <motion.section
                key={item.year}
                ref={(node) => {
                  sectionRefs.current[index] = node;
                }}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.7, ease: easeOut }}
                className="mb-14 scroll-mt-28"
              >
                <div
                  className={[
                    "glass-panel relative overflow-hidden rounded-2xl p-8 md:p-10",
                    interlude ? styles["interlude-card"] : "",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "pointer-events-none absolute -top-10 -right-4 font-mono text-[96px] font-extrabold opacity-[0.07] md:text-[128px]",
                      interlude ? "text-sand" : "text-accent",
                    ].join(" ")}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  {/* 间距挂在 pill 行上：github-markdown-css 的 .markdown-body{margin:0}
                      是无层级的，会盖掉 markdown 容器自身的 mt-* 工具类 */}
                  <div className="mb-8 flex flex-wrap items-center gap-3">
                    <span
                      className={[
                        "rounded-full px-3 py-1 font-mono text-[12px] tracking-wider",
                        interlude
                          ? "bg-sand/10 text-sand"
                          : "bg-accent/10 text-accent",
                      ].join(" ")}
                    >
                      {item.year}
                    </span>
                    {interlude && (
                      <span className="text-[12px] tracking-wider text-sand/80">
                        ✦ {t("interlude")}
                      </span>
                    )}
                  </div>

                  <div className="markdown-body work-markdown">
                    <Markdown rehypePlugins={[remarkGfm]}>
                      {item.description}
                    </Markdown>
                  </div>
                </div>
              </motion.section>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Work;
