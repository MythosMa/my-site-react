"use client";

import React, { use } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { useTranslation } from "@/app/i18n/client";
import { Params } from "@/types/common";
import TiwtterHeart from "./twitter-heart";
import LightButton from "./light-button";
import SquareLoading from "./square-loading";

const EASE = [0.22, 1, 0.36, 1] as const;

const Frontend = ({ params }: { params: Params }) => {
  const { lng } = use(params);
  const { t } = useTranslation(lng, "frontend");
  const reduce = useReducedMotion();

  const experiments: {
    key: string;
    component: React.ReactNode;
  }[] = [
    {
      key: "twitter-heart",
      component: <TiwtterHeart size={100} />,
    },
    {
      key: "light-button",
      // 按钮底色提到 hairline 一档，避免在 void 上隐形；
      // 光色用全站 signal 冷蓝，替换原 demo 的纯蓝
      component: (
        <LightButton
          buttonColor="#1e2a3a"
          textColor="#f0f0f0"
          lightColor="#7fa8c4"
          text="Test Button"
        />
      ),
    },
    {
      key: "square-loading",
      component: <SquareLoading />,
    },
  ];

  return (
    <div className="section-shell pt-14 pb-16 md:pt-20">
      <div className="flex items-baseline gap-4">
        <span className="font-mono text-[12px] tracking-[0.22em] text-ink-faint">
          SHEET 04 / 05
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
        {t("tip")}
      </p>

      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {experiments.map((experiment, index) => (
          <motion.section
            key={experiment.key}
            {...(reduce
              ? {}
              : {
                  initial: { opacity: 0, y: 26 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, margin: "-40px" },
                  transition: {
                    duration: 0.55,
                    delay: index * 0.08,
                    ease: EASE,
                  },
                })}
            className="frame frame-flat flex min-h-[480px] flex-col"
          >
            <div className="flex items-baseline gap-3 border-b border-hairline-soft px-5 py-3">
              <span className="font-mono text-[11px] tracking-[0.2em] text-ink-faint">
                EXP {String(index + 1).padStart(2, "0")}
              </span>
              <span aria-hidden className="rule-leader flex-1 self-center" />
              <span className="font-mono text-[11px] tracking-[0.16em] text-signal">
                {t(`${experiment.key}.state`)}
              </span>
            </div>

            <div className="relative flex min-h-[300px] flex-1 items-center justify-center overflow-hidden border-b border-hairline-soft px-5 py-8">
              {experiment.component}
            </div>

            <div className="p-5">
              <h2 className="font-display text-[17px] font-bold text-ink">
                {t(`${experiment.key}.title`)}
              </h2>
              <p className="mt-2 text-[14px] leading-6 text-ink-dim">
                {t(`${experiment.key}.hint`)}
              </p>
              <ul className="mt-4 flex flex-col gap-1.5">
                {Array.from({ length: 3 }, (_, itemIndex) => (
                  <li
                    key={`${experiment.key}-${itemIndex}`}
                    className="relative pl-4 text-[13px] leading-6 text-ink-faint"
                  >
                    <span
                      aria-hidden
                      className="absolute top-[7px] left-0 h-[4px] w-[4px] bg-ink-faint"
                    />
                    {t(`${experiment.key}.description.${itemIndex + 1}`)}
                  </li>
                ))}
              </ul>
            </div>
          </motion.section>
        ))}
      </div>
    </div>
  );
};

export default Frontend;
