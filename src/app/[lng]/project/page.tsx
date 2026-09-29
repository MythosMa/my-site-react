"use client";

import { useEffect, useRef, use } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useTranslation } from "@/app/i18n/client";
import { getSubWebApi } from "@/api/subWeb";
import { useRequest } from "@/hooks/useRequest";
import { Params } from "@/types/common";
import styles from "./index.module.scss";

const easeOut = [0.22, 1, 0.36, 1] as const;

type ProjectMeta = {
  group: "game" | "algorithm";
  emoji: string;
};

const PROJECT_META: Record<string, ProjectMeta> = {
  "Run Game": { group: "game", emoji: "🏃" },
  "Mess Game": { group: "game", emoji: "🧩" },
  Tetris: { group: "game", emoji: "🧱" },
  "A Star": { group: "algorithm", emoji: "🌟" },
  "Game of Life": { group: "algorithm", emoji: "🦠" },
};

const toAbsolute = (url: string) => {
  if (/^https?:\/\//.test(url)) return url;
  return `https://www.mythosma.com${url.startsWith("/") ? "" : "/"}${url}`;
};

/** 鼠标跟随聚光灯卡片 */
const SpotlightCard = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const onMove = (e: MouseEvent) => {
      const rect = node.getBoundingClientRect();
      node.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      node.style.setProperty("--my", `${e.clientY - rect.top}px`);
    };
    node.addEventListener("mousemove", onMove);
    return () => node.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div ref={ref} className={`${styles.spotlight} ${className}`}>
      {children}
    </div>
  );
};

const Project = ({ params }: { params: Params }) => {
  const { lng } = use(params);
  const { t } = useTranslation(lng, "project");

  const isFetch = useRef(false);
  const { data, fetchData } = useRequest(getSubWebApi, { defaultValue: [] });

  useEffect(() => {
    if (!isFetch.current) {
      fetchData();
      isFetch.current = true;
    }
  }, [fetchData]);

  const groups: { key: "game" | "algorithm"; labelKey: string }[] = [
    { key: "game", labelKey: "groupGame" },
    { key: "algorithm", labelKey: "groupAlgorithm" },
  ];

  const renderCard = (
    item: { id: number; name: string; url: string },
    index: number
  ) => {
    const meta = PROJECT_META[item.name];
    return (
      <motion.div
        key={item.id}
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.55, delay: index * 0.07, ease: easeOut }}
      >
        <Link href={toAbsolute(item.url)} target="_blank" className="block h-full">
          <SpotlightCard className="glass-panel group flex h-full flex-col rounded-2xl p-7 transition-all duration-300 hover:-translate-y-1.5">
            <div className="flex items-start justify-between">
              <span className="text-[36px] leading-none">
                {meta?.emoji ?? "🕹️"}
              </span>
              <span className="font-mono text-[11px] text-ink-faint transition-colors group-hover:text-cyan">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="mt-6 text-[20px] font-bold text-ink transition-colors group-hover:text-cyan">
              {item.name}
            </h3>
            <p className="mt-3 flex-1 text-[13px] leading-6 text-ink-dim">
              {t(`projects.${item.name}.description`)}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {(
                t(`projects.${item.name}.tags`, {
                  returnObjects: true,
                  defaultValue: "",
                }) as string[]
              ).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-hairline bg-surface-2/60 px-2.5 py-0.5 font-mono text-[11px] text-ink-dim"
                >
                  {tag}
                </span>
              ))}
            </div>
            <span className="mt-6 inline-flex items-center font-mono text-[12px] text-ink-faint opacity-0 transition-all duration-300 group-hover:opacity-100">
              {t("playNow")} <span className="ml-1 text-cyan">↗</span>
            </span>
          </SpotlightCard>
        </Link>
      </motion.div>
    );
  };

  return (
    <div className="section-shell pb-16">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: easeOut }}
        className="pt-16 md:pt-20"
      >
        <div className="flex items-center gap-3">
          <span className="h-[1px] w-10 bg-gradient-to-r from-transparent to-cyan" />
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

      {groups.map((group) => {
        const items = data.filter(
          (item) => PROJECT_META[item.name]?.group === group.key
        );
        if (!items.length) return null;
        return (
          <section key={group.key} className="mt-14">
            <h2 className="flex items-center gap-3 text-[20px] font-bold text-ink">
              <span className="h-4 w-[3px] rounded-full bg-gradient-to-b from-cyan to-aurora" />
              {t(group.labelKey)}
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, index) => renderCard(item, index))}
            </div>
          </section>
        );
      })}

      {/* 未归类项目兜底（后端新增项目时不会丢失展示） */}
      {(() => {
        const rest = data.filter((item) => !PROJECT_META[item.name]);
        if (!rest.length) return null;
        return (
          <section className="mt-14">
            <h2 className="flex items-center gap-3 text-[20px] font-bold text-ink">
              <span className="h-4 w-[3px] rounded-full bg-gradient-to-b from-aurora to-magenta" />
              {t("groupOther")}
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((item, index) => renderCard(item, index))}
            </div>
          </section>
        );
      })()}
    </div>
  );
};

export default Project;
