"use client";

import * as heroicons from "@heroicons/react/24/outline";
import type { ComponentType, SVGProps } from "react";

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

/**
 * 组件名 → heroicons 官网上的 kebab 名，数据库 sub_web.icon 存的就是后者，
 * 所以新增项目只要在官网挑个名字写进库，不必再发前端版本。
 * 324 个名字与官方 svg 文件名逐一对齐，带数字的靠下面四条规则覆盖：
 * H1Icon → h1（大写字母后的数字不拆）、Squares2X2Icon → squares-2x2、
 * Cog6ToothIcon → cog-6-tooth、Square3Stack3DIcon → square-3-stack-3d。
 */
const toKebab = (componentName: string) =>
  componentName
    .replace(/Icon$/, "")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/([a-z])(\d)/g, "$1-$2")
    .replace(/(\d)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();

const ICONS: Record<string, IconComponent> = Object.fromEntries(
  Object.entries(heroicons)
    .filter(([name]) => name.endsWith("Icon"))
    .map(([name, component]) => [toKebab(name), component as IconComponent]),
);

const HeroIcon = ({ name, className }: { name: string; className?: string }) => {
  const Icon = ICONS[name] ?? ICONS.cube;

  // 名字拼错时页面看不出异常（长得和兜底一样），所以开发环境必须喊一声
  if (!ICONS[name] && process.env.NODE_ENV !== "production") {
    console.warn(
      `[HeroIcon] 未知的图标名 "${name}"，已回落为 cube。可用名字见 heroicons.com`,
    );
  }

  return <Icon className={className} />;
};

export default HeroIcon;
