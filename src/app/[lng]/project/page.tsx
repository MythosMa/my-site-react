"use client";

import Link from "next/link";
import { use, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";

import { useTranslation } from "@/app/i18n/client";
import { getSubWebApi, SubWebDto } from "@/api/subWeb";
import { useRequest } from "@/hooks/useRequest";
import { Params } from "@/types/common";
import Spotlight from "@/components/spotlight";

const EASE = [0.22, 1, 0.36, 1] as const;

// 324 个 heroicons 全量注册在 HeroIcon 里，拆成单独 chunk 只在本页加载
const HeroIcon = dynamic(() => import("@/components/heroIcon"), {
  ssr: false,
  loading: () => <span className="block h-6 w-6" />,
});

/** 库里 icon 为空时按分组兜底，值是 heroicons 官网的 kebab 名 */
const GROUP_ICONS: Record<string, string> = {
  game: "cube",
  algorithm: "cpu-chip",
  other: "cube-transparent",
};

const GROUP_ORDER = ["game", "algorithm", "other"] as const;

/**
 * 分组值必须收敛到已知三档。
 * 之前是精确匹配 + 无兜底渲染：库里写成 "Game"、中文或带空格，
 * 那张卡片会整块从页面上消失，而且不报错。
 */
const resolveGroup = (item: SubWebDto) => {
  const group = item.group?.trim().toLowerCase() ?? "";
  return (GROUP_ORDER as readonly string[]).includes(group) ? group : "other";
};

const resolveIconName = (item: SubWebDto) =>
  item.icon || GROUP_ICONS[resolveGroup(item)] || "cube";

const toAbsolute = (url: string) => {
  if (/^https?:\/\//.test(url)) return url;
  return `https://www.mythosma.com${url.startsWith("/") ? "" : "/"}${url}`;
};

const Project = ({ params }: { params: Params }) => {
  const { lng } = use(params);
  const { t } = useTranslation(lng, "project");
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

  const groups = GROUP_ORDER.map((key) => ({
    key,
    items: data.filter((item) => resolveGroup(item) === key),
  })).filter((group) => group.items.length > 0);

  /* 编号跨分组连续，所以在渲染前先编好，不在 JSX 里递增 */
  const serials = new Map<number, number>();
  groups.forEach((group) =>
    group.items.forEach((item) => serials.set(item.id, serials.size + 1))
  );

  return (
    <div className="section-shell pt-14 pb-16 md:pt-20">
      {/* ============ 页头 ============ */}
      <div className="flex items-baseline gap-4">
        <span className="font-mono text-[12px] tracking-[0.22em] text-ink-faint">
          SHEET 03 / 05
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

      {/* ============ 分组图版 ============ */}
      {groups.map((group, groupIndex) => (
        <section key={group.key} className="mt-14 md:mt-16">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-hairline pb-3">
            <span className="font-mono text-[11px] tracking-[0.2em] text-ink-faint">
              G{String(groupIndex + 1).padStart(2, "0")}
            </span>
            <h2 className="font-display text-[18px] font-black text-ink md:text-[20px]">
              {t(`group.${group.key}`)}
            </h2>
            <span aria-hidden className="rule-leader hidden flex-1 self-center sm:block" />
            <span className="font-mono text-[12px] text-ink-faint">
              {String(group.items.length).padStart(2, "0")}
            </span>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {group.items.map((item, cellIndex) => {
              const index = serials.get(item.id) ?? 0;
              const description = item.description ?? "";
              const tags = item.tags ?? [];

              return (
                <motion.div
                  key={item.id}
                  className="h-full"
                  {...(reduce
                    ? {}
                    : {
                        initial: { opacity: 0, y: 26 },
                        whileInView: { opacity: 1, y: 0 },
                        viewport: { once: true, margin: "-40px" },
                        transition: {
                          duration: 0.55,
                          delay: cellIndex * 0.08,
                          ease: EASE,
                        },
                      })}
                >
                  <Spotlight className="h-full">
                    <Link
                      href={toAbsolute(item.url)}
                      target="_blank"
                      rel="noreferrer"
                      className="frame group flex h-full flex-col p-6"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-ink-faint transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-signal group-hover:-rotate-6">
                          <HeroIcon
                            name={resolveIconName(item)}
                            className="h-6 w-6"
                          />
                        </span>
                        <span className="font-mono text-[11px] tracking-[0.2em] text-ink-faint transition-colors duration-300 group-hover:text-signal">
                          {String(index).padStart(2, "0")}
                        </span>
                      </div>

                      <h3 className="mt-6 font-display text-[18px] font-bold text-ink transition-colors duration-300 group-hover:text-signal">
                        {item.name}
                      </h3>
                      {description && (
                        <p className="mt-3 flex-1 text-[14px] leading-6 text-ink-dim">
                          {description}
                        </p>
                      )}

                      {tags.length > 0 && (
                        <div className="mt-5 flex flex-wrap gap-1.5">
                          {tags.map((tag) => (
                            <span
                              key={tag}
                              className="border border-hairline px-2 py-0.5 font-mono text-[12px] text-ink-dim transition-colors duration-300 group-hover:border-signal-dim"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <span className="mt-6 flex items-center gap-3 border-t border-hairline-soft pt-4 font-mono text-[12px] tracking-[0.16em] text-ink-faint transition-colors duration-300 group-hover:text-signal">
                        {t("playNow")}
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
              );
            })}
          </div>
        </section>
      ))}

      {/* ============ 加载中 / 空 / 失败 ============ */}
      {loading && data.length === 0 && (
        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={`skeleton-${index}`}
              className="frame frame-flat frame-hidden-edge h-[200px] p-6"
            >
              <span className="block font-mono text-[11px] tracking-[0.2em] text-ink-faint">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
          ))}
        </div>
      )}

      {!loading && data.length === 0 && (
        <div className="frame frame-flat frame-hidden-edge mt-14 p-8">
          <p className="font-mono text-[13px] text-ink-faint">
            {error ? t("error") : t("empty")}
          </p>
        </div>
      )}
    </div>
  );
};

export default Project;
