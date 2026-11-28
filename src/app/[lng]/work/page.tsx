"use client";

import { use, useEffect, useMemo, useRef, useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "github-markdown-css";
import { motion, useReducedMotion } from "framer-motion";

import { useTranslation } from "@/app/i18n/client";
import { Params } from "@/types/common";
import { useRequest } from "@/hooks/useRequest";
import {
  getWordCloudsApi,
  getWorksApi,
  WordCloudDTO,
  WorkDTO,
} from "@/api/work";

const EASE = [0.22, 1, 0.36, 1] as const;

/* 库里没有间章标记位，只能从正文认；这两个词来自服务端文案，别在前端改 */
const INTERLUDE_KEYWORDS = ["日本", "流浪"];

const isInterlude = (work: WorkDTO) =>
  INTERLUDE_KEYWORDS.some((keyword) => work.description.includes(keyword));

/* year 形如 "2023-2026"，取起始年；解析不出年份的记 0，沉底且保持原有相对顺序 */
const startYear = (year: string) => Number.parseInt(year, 10) || 0;

/* 接口的 value 是权重（120–400），字号就是它唯一诚实的表达方式 */
const skillTier = (value: number) => {
  if (value >= 300) return "text-[18px] font-bold text-ink";
  if (value >= 220) return "text-[15px] font-semibold text-ink-dim";
  return "text-[14px] text-ink-faint";
};

const SkillField = ({
  words,
  reduce,
}: {
  words: WordCloudDTO[];
  reduce: boolean;
}) => {
  const sorted = useMemo(
    () => [...words].sort((a, b) => b.value - a.value),
    [words]
  );

  return (
    <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3">
      {sorted.map((word, index) => (
        <motion.span
          key={word.text}
          {...(reduce
            ? {}
            : {
                initial: { opacity: 0, y: 12 },
                whileInView: { opacity: 1, y: 0 },
                viewport: { once: true, margin: "-40px" },
                transition: {
                  duration: 0.4,
                  delay: Math.min(index * 0.02, 0.8),
                  ease: EASE,
                },
              })}
          className={`${skillTier(
            word.value
          )} transition-colors duration-300 hover:text-signal`}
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
  const reduce = useReducedMotion();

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
  const {
    data: workDatas,
    loading,
    error,
    fetchData: fetchWorks,
  } = useRequest<WorkDTO[]>(getWorksApi, { defaultValue: [] });

  useEffect(() => {
    if (!isWorkFetch.current) {
      fetchWorks();
      isWorkFetch.current = true;
    }
  }, [fetchWorks]);

  /* 接口按 id 升序（从过去到现在）返回；页面要最新经历在最上面，
     显式按时间倒序排，不依赖接口的返回顺序 */
  const orderedWorks = useMemo(
    () => [...workDatas].sort((a, b) => startYear(b.year) - startYear(a.year)),
    [workDatas]
  );

  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const index = sectionRefs.current.indexOf(entry.target as HTMLElement);
          if (index >= 0) setActiveIndex(index);
        });
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );
    sectionRefs.current.forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, [orderedWorks]);

  const scrollToChapter = (index: number) => {
    sectionRefs.current[index]?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const rise = reduce
    ? {}
    : {
        initial: { opacity: 0, y: 24 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-70px" },
        transition: { duration: 0.6, ease: EASE },
      };

  return (
    <div className="work-page section-shell pt-14 pb-16 md:pt-20">
      {/* ============ 页头 ============ */}
      <div className="flex items-baseline gap-4">
        <span className="font-mono text-[12px] tracking-[0.22em] text-ink-faint">
          SHEET 02 / 05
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
      <p className="mt-5 max-w-[62ch] text-[15px] leading-7 text-ink-dim">
        {t("subtitle")}
      </p>

      {/* ============ 技能 ============ */}
      {wordCloudDatas.length > 0 && (
        <motion.section {...rise} className="work-skills frame frame-flat mt-12 p-6 md:p-8">
          <div className="flex flex-wrap items-baseline gap-x-4 border-b border-hairline-soft pb-3">
            <span className="font-mono text-[11px] tracking-[0.2em] text-ink-faint">
              PLATE 01
            </span>
            <h2 className="font-display text-[16px] font-black text-ink">
              {t("skills")}
            </h2>
            <span
              aria-hidden
              className="rule-leader hidden flex-1 self-center sm:block"
            />
          </div>
          <SkillField words={wordCloudDatas} reduce={!!reduce} />
        </motion.section>
      )}

      {/* ============ 章节 ============ */}
      <div className="work-chapters mt-14 flex gap-10 md:mt-16">
        <nav className="sticky top-20 hidden h-fit w-44 shrink-0 md:block">
          <div className="border-l border-hairline py-1 pl-5">
            {orderedWorks.map((item, index) => {
              const active = index === activeIndex;
              return (
                <button
                  key={item.year}
                  type="button"
                  onClick={() => scrollToChapter(index)}
                  className="group relative mb-5 block cursor-pointer text-left last:mb-0"
                >
                  {active ? (
                    <motion.span
                      aria-hidden
                      layoutId={reduce ? undefined : "work-nav-marker"}
                      transition={{ duration: 0.45, ease: EASE }}
                      className="absolute top-[5px] -left-[28px] h-[7px] w-[7px] border border-signal bg-signal"
                    />
                  ) : (
                    <span
                      aria-hidden
                      className="absolute top-[5px] -left-[28px] h-[7px] w-[7px] border border-ink-faint bg-transparent transition-colors duration-300 group-hover:border-ink-dim"
                    />
                  )}
                  <span
                    className={[
                      "block font-mono text-[13px] transition-colors duration-300",
                      active
                        ? "text-signal"
                        : "text-ink-faint group-hover:text-ink-dim",
                    ].join(" ")}
                  >
                    {item.year}
                  </span>
                  {isInterlude(item) && (
                    <span className="mt-1 block text-[12px] text-ink-faint">
                      {t("interlude")}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="min-w-0 flex-1">
          {orderedWorks.map((item, index) => {
            const interlude = isInterlude(item);
            return (
              <motion.section
                key={item.year}
                ref={(node) => {
                  sectionRefs.current[index] = node;
                }}
                {...rise}
                className="work-chapter mb-10 scroll-mt-20 last:mb-0"
              >
                <div
                  data-active={index === activeIndex}
                  className={[
                    "frame frame-flat p-6 transition-[border-color,background-color] duration-500 md:p-9",
                    interlude ? "frame-hidden-edge" : "",
                  ].join(" ")}
                >
                  <div className="mb-7 flex flex-wrap items-center gap-3 border-b border-hairline-soft pb-4">
                    <span className="border border-hairline px-2.5 py-1 font-mono text-[13px] tracking-wider text-ink-dim">
                      {item.year}
                    </span>
                    {interlude && (
                      <span className="font-mono text-[12px] tracking-[0.16em] text-ink-faint">
                        [ {t("interlude")} ]
                      </span>
                    )}
                    <span
                      aria-hidden
                      className="rule-leader hidden flex-1 self-center sm:block"
                    />
                    <span className="font-mono text-[11px] tracking-[0.2em] text-ink-faint">
                      CH {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {/* 间距挂在这条 title block 行上：github-markdown-css 是无层级的，
                      .markdown-body{margin:0} 会盖掉 markdown 容器自己的 mt-* */}
                  <div className="markdown-body work-markdown">
                    <Markdown rehypePlugins={[remarkGfm]}>
                      {item.description}
                    </Markdown>
                  </div>
                </div>
              </motion.section>
            );
          })}

          {loading && orderedWorks.length === 0 && (
            <div className="frame frame-flat frame-hidden-edge p-8">
              <span className="block font-mono text-[11px] tracking-[0.2em] text-ink-faint">
                CH 01
              </span>
            </div>
          )}

          {!loading && orderedWorks.length === 0 && (
            <div className="frame frame-flat frame-hidden-edge p-8">
              <p className="font-mono text-[13px] text-ink-faint">
                {error ? t("error") : t("empty")}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Work;
