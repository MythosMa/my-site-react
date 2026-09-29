"use client";

import { useEffect, useRef, use } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BeakerIcon,
  BoltIcon,
  CpuChipIcon,
  CubeIcon,
  CubeTransparentIcon,
  MapIcon,
  SparklesIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";
import { useTranslation } from "@/app/i18n/client";
import { getSubWebApi, SubWebDto } from "@/api/subWeb";
import { useRequest } from "@/hooks/useRequest";
import { Params } from "@/types/common";
import styles from "./index.module.scss";

const easeOut = [0.22, 1, 0.36, 1] as const;

/**
 * 本地兜底元数据：后端 sub-webs 接口补充 description/tags/group/icon 字段后，
 * 服务端数据优先，届时本映射与 locales 里 project.json 的 projects 段可删除
 * （详见 docs/redesign-log.md「服务端接管预留」）。
 */
const PROJECT_META: Record<string, { group: string; icon: string }> = {
  "Run Game": { group: "game", icon: "bolt" },
  "Mess Game": { group: "game", icon: "sparkles" },
  Tetris: { group: "game", icon: "grid" },
  "A Star": { group: "algorithm", icon: "map" },
  "Game of Life": { group: "algorithm", icon: "beaker" },
};

const ICONS = {
  bolt: BoltIcon,
  sparkles: SparklesIcon,
  grid: Squares2X2Icon,
  map: MapIcon,
  beaker: BeakerIcon,
  cube: CubeIcon,
  cpu: CpuChipIcon,
  transparentCube: CubeTransparentIcon,
} as const;

/** 后端新增项目时的兜底图标：按分组给一个，避免所有卡片长一样 */
const GROUP_ICONS: Record<string, keyof typeof ICONS> = {
  game: "cube",
  algorithm: "cpu",
  other: "transparentCube",
};

const GROUP_ORDER = ["game", "algorithm", "other"] as const;

const resolveGroup = (item: SubWebDto) =>
  item.group ?? PROJECT_META[item.name]?.group ?? "other";

const resolveIcon = (item: SubWebDto) => {
  const key =
    item.icon ?? PROJECT_META[item.name]?.icon ?? GROUP_ICONS[resolveGroup(item)];
  return ICONS[key as keyof typeof ICONS] ?? CubeIcon;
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

  const renderCard = (item: SubWebDto, index: number) => {
    const Icon = resolveIcon(item);
    // 服务端字段优先，缺省回落到本地 i18n 文案
    const description =
      item.description ?? t(`projects.${item.name}.description`);
    const tags =
      item.tags ??
      ((t(`projects.${item.name}.tags`, {
        returnObjects: true,
        defaultValue: "",
      }) as string[]) ||
        []);

    return (
      <motion.div
        key={item.id}
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.55, delay: index * 0.07, ease: easeOut }}
      >
        <Link
          href={toAbsolute(item.url)}
          target="_blank"
          className="block h-full"
        >
          <SpotlightCard className="glass-panel group flex h-full flex-col rounded-2xl p-7 transition-all duration-300 hover:-translate-y-1.5">
            <div className="flex items-start justify-between">
              <span className="text-ink-faint transition-colors duration-300 group-hover:text-accent">
                <Icon className="h-7 w-7" />
              </span>
              <span className="font-mono text-[11px] text-ink-faint transition-colors group-hover:text-accent">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="mt-6 text-[20px] font-bold text-ink transition-colors group-hover:text-accent">
              {item.name}
            </h3>
            <p className="mt-3 flex-1 text-[13px] leading-6 text-ink-dim">
              {description}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-hairline bg-surface-2/60 px-2.5 py-0.5 font-mono text-[11px] text-ink-dim"
                >
                  {tag}
                </span>
              ))}
            </div>
            <span className="mt-6 inline-flex items-center font-mono text-[12px] text-ink-faint opacity-0 transition-all duration-300 group-hover:opacity-100">
              {t("playNow")} <span className="ml-1 text-accent">↗</span>
            </span>
          </SpotlightCard>
        </Link>
      </motion.div>
    );
  };

  const groups = GROUP_ORDER.map((key) => ({
    key,
    items: data.filter((item) => resolveGroup(item) === key),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="section-shell pb-16">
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

      {groups.map((group) => (
        <section key={group.key} className="mt-14">
          <h2 className="flex items-center gap-3 text-[20px] font-bold text-ink">
            <span
              className={[
                "h-4 w-[3px] rounded-full bg-gradient-to-b",
                group.key === "other"
                  ? "from-sand to-sand/40"
                  : "from-accent to-accent-bright/40",
              ].join(" ")}
            />
            {t(`group.${group.key}`)}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {group.items.map((item, index) => renderCard(item, index))}
          </div>
        </section>
      ))}
    </div>
  );
};

export default Project;
