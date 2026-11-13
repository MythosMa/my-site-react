import * as heroicons from "@heroicons/react/24/outline";
import { writeFileSync } from "fs";
const toKebab = (n) => n.replace(/Icon$/, "")
  .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
  .replace(/([a-z])([A-Z])/g, "$1-$2")
  .replace(/([a-z])(\d)/g, "$1-$2")
  .replace(/(\d)([A-Z][a-z])/g, "$1-$2")
  .toLowerCase();
const names = Object.keys(heroicons).filter(n => n.endsWith("Icon")).map(toKebab).sort();
const header = `# sub_web.icon 可用值清单（共 ${names.length} 个）
# 来源：@heroicons/react 24/outline，与 heroicons.com 上的图标名逐一对齐
# 用法：在数据库 sub_web.icon 里填下面任意一个名字（小写、连字符，不要加 Icon 后缀）
#      名字写错不会报错，线上会静默回落成 cube，开发环境 console.warn
# 可视化预览：heroicons.com（选 24 outline 那一栏）
# 重新生成：升级 heroicons 后跑 node scripts/gen-icon-list.mjs
`;
writeFileSync("docs/icons.txt", header + names.join("\n") + "\n");
console.log("写入 docs/icons.txt，共", names.length, "个名字");
