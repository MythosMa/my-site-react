"use client";

import { useTranslation } from "@/app/i18n/client";
import Slider from "react-slick";

import styled from "styled-components";
import { motion } from "framer-motion";
import styles from "./page.module.scss";

import SlickItem from "./components/slick-item";
import TiwtterHeart from "./twitter-heart";
import React, { use } from "react";
import LightButton from "./light-button";
import SquareLoading from "./square-loading";
import { Params } from "@/types/common";

const StyledSlider = styled(Slider)`
  .slick-list,
  .slick-track,
  .slick-slide,
  .slick-slide > div {
    height: 100%;
  }
`;

const Frontend = ({ params }: { params: Params }) => {
  const { lng } = use(params);
  const { t } = useTranslation(lng, "frontend");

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

  const renderSlickItem = (key: string, children: React.ReactNode) => {
    return (
      <div key={key} className={"w-full h-full p-3"}>
        <div
          className={[styles["slick-item-container"], "w-full h-full"].join(
            " "
          )}
        >
          {children}
        </div>
      </div>
    );
  };

  return (
    <div className="section-shell pb-16">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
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
          {t("tip")}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="mt-12 text-ink"
      >
        <StyledSlider
          infinite={false}
          autoplay={false}
          responsive={[
            {
              breakpoint: 1920,
              settings: {
                slidesToShow: 3,
              },
            },
            {
              breakpoint: 1280,
              settings: {
                slidesToShow: 2,
              },
            },
            {
              breakpoint: 768,
              settings: {
                slidesToShow: 1,
              },
            },
          ]}
          slidesToShow={3}
          slidesToScroll={1}
        >
          {Items.map((item, index) => {
            return renderSlickItem(
              `slick-item-` + index,
              <SlickItem {...item}></SlickItem>
            );
          })}
        </StyledSlider>
      </motion.div>
    </div>
  );
};

export default Frontend;
