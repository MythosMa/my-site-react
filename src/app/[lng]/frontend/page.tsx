"use client";

import React, { use, useSyncExternalStore } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { motion, useReducedMotion } from "framer-motion";

import { useTranslation } from "@/app/i18n/client";
import { Params } from "@/types/common";
import SlickItem from "./components/slick-item";
import TiwtterHeart from "./twitter-heart";
import LightButton from "./light-button";
import SquareLoading from "./square-loading";

const EASE = [0.22, 1, 0.36, 1] as const;

const subscribeResize = (onChange: () => void) => {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
};

const getSlidesToShow = () => {
  if (window.innerWidth < 768) return 1;
  if (window.innerWidth < 1280) return 2;
  return 3;
};

const getServerSlidesToShow = () => 3;

/** react-slick 的 responsive 只在 resize 跨断点时生效，首屏不会应用，所以自己算 */
const useSlidesToShow = () =>
  useSyncExternalStore(subscribeResize, getSlidesToShow, getServerSlidesToShow);

const Frontend = ({ params }: { params: Params }) => {
  const { lng } = use(params);
  const { t } = useTranslation(lng, "frontend");
  const slidesToShow = useSlidesToShow();
  const reduce = useReducedMotion();

  const Items: {
    component: React.ReactNode;
    content: { title: string; descriptionList: string[] };
  }[] = [
    {
      component: <TiwtterHeart size={100} />,
      content: {
        title: t("twitter-heart.title"),
        descriptionList: [
          t("twitter-heart.description.1"),
          t("twitter-heart.description.2"),
          t("twitter-heart.description.3"),
          t("twitter-heart.description.4"),
        ],
      },
    },
    {
      component: (
        <LightButton
          buttonColor={"#0f0f0f"}
          textColor={"f0f0f0"}
          lightColor={"#0b34ff"}
          text={"Test Button"}
        ></LightButton>
      ),
      content: {
        title: t("light-button.title"),
        descriptionList: [
          t("light-button.description.1"),
          t("light-button.description.2"),
          t("light-button.description.3"),
        ],
      },
    },
    {
      component: <SquareLoading />,
      content: {
        title: t("square-loading.title"),
        descriptionList: [
          t("square-loading.description.1"),
          t("square-loading.description.2"),
          t("square-loading.description.3"),
        ],
      },
    },
  ];

  const renderSlickItem = (key: string, index: number, children: React.ReactNode) => (
    <div key={key} className="h-full w-full p-2.5">
      <div className="frame frame-flat flex h-full w-full flex-col">
        <span className="flex items-baseline gap-3 border-b border-hairline-soft px-4 py-2.5">
          <span className="font-mono text-[11px] tracking-[0.2em] text-ink-faint">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span aria-hidden className="rule-leader flex-1 self-center" />
        </span>
        <div className="min-h-0 flex-1">{children}</div>
      </div>
    </div>
  );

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

      <motion.div
        {...(reduce
          ? {}
          : {
              initial: { opacity: 0, y: 26 },
              animate: { opacity: 1, y: 0 },
              transition: { duration: 0.7, delay: 0.12, ease: EASE },
            })}
        className="frontend-slider mt-12 h-[460px] text-ink sm:h-[480px] md:h-[520px]"
      >
        <Slider
          className="h-full"
          infinite={false}
          autoplay={false}
          slidesToShow={slidesToShow}
          slidesToScroll={1}
        >
          {Items.map((item, index) =>
            renderSlickItem(
              `slick-item-${index}`,
              index,
              <SlickItem {...item}></SlickItem>
            )
          )}
        </Slider>
      </motion.div>
    </div>
  );
};

export default Frontend;
