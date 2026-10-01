# 设计理念说明书 —— "深空叙事 Deep Space Narrative"

> 本文档解释这次个人站点改造的设计决策。目标读者：站点所有者（Mythos Ma）。
> 配套文档：[redesign-log.md](./redesign-log.md)（改造记录）。

## 1. 定位：这个站点在替你说什么

一句话人设：

> **"会做图形和交互的资深工程师——从游戏引擎一路做到工业可视化。"**

设计的一切决策都服务于这句话：

- 你有游戏客户端（Cocos2d-x/C++）和 WebGL/Three.js/Canvas 背景，所以**动效不是装饰，是能力证明**。站点本身就是你作品集的第一件展品。
- 你的经历横跨游戏、教育、国际品牌、智能仓储，所以用**"章节叙事"**而不是平铺列表来组织工作经历——弧线本身就是差异化。
- 目标观众是求职者视角的 HR / 技术面试官，所以 Work / Project / About 三页是第一优先级，每页都在回答一个问题：
  - Work：他做过什么，深度如何？
  - Project：他写代码有热情吗？
  - About：他是个什么样的人？

## 2. 视觉语言

### 2.1 配色（定义在 `src/app/globals.css` 的 `@theme`）

> v2 修订（2026-09-29）：应用户反馈"AI 感略重"，废弃青→紫→品红彩虹渐变，改为**降饱和单色系**——全站只有一个强调色 `accent`（灰调 teal），类名全部改用语义 token，改配色只需改 `@theme` 一处。

| Token | 色值 | 用途 |
|---|---|---|
| `void` | `#05070a` | 页面底色（近黑，中性偏蓝灰） |
| `abyss` / `surface` / `surface-2` | `#080b11` / `#0c1017` / `#121722` | 面板层次 |
| `hairline` | `#1d2430` | 边框、分隔线 |
| `ink` / `ink-dim` / `ink-faint` | `#e6e9ee` / `#9aa4b2` / `#5d6673` | 三级文字 |
| `accent` | `#6fa8a0` | **唯一强调色**（降饱和 teal，hover 用 `accent-bright #8fc4bc`） |
| `sand` | `#c2a878` | **专用**于"人生间章"（日本那一年）等暖色例外 |

原则：**冷色为主、单一暖色例外、拒绝彩虹渐变**。渐变大字 `.text-gradient` 改为白→灰 teal 的同色相微渐变；sand 只出现在间章和"其他/彩蛋"分组标记上。

### 2.2 排版

- 标题：超大字号（hero 64px / 页头 52px，移动端 36px）+ `font-extrabold`，渐变大字用 `.text-gradient`（白→灰 teal 微渐变）。
- 标签/编号/代码感文字：等宽字体（`font-mono`）+ 大 letterspacing + 全大写，如 `CAREER TIMELINE`、`01`、`> 游戏开发讲师`。这是"工程师气质"的主要来源。
- 正文：14–16px，行高 1.7+，颜色用 `ink-dim`（不刺眼的灰蓝）。

### 2.3 三种反复出现的母题

1. **玻璃拟态面板** `.glass-panel`：半透明深色 + 1px hairline 边框 + blur。所有卡片、导航、统计块统一使用。
2. **渐变细线**：页头 eyebrow 前的 `——→` 短线、卡片顶部的渐变条。
3. **编号**：`01 / 02 / 03` 等宽数字出现在章节卡片、项目卡片上，强化"章节感"。

### 2.4 图标：只用 heroicons 线性图标，不用 emoji

> v3 修订（2026-09-29）：应用户反馈，emoji 全部清除（项目卡按分组用同一图标也改成每个项目一个），全站图标统一为 `@heroicons/react/24/outline`。

理由：emoji 在不同系统上字形差异极大、色彩饱和度高，会破坏单色系配色，也显得不像工程师的作品。线性图标是单色描边，可以直接吃 `text-ink-faint` / `text-accent` / `text-sand` 这些语义色，hover 变色也自然。

- 尺寸统一 `h-7 w-7`（28px），卡片内左上角，默认 `ink-faint`，hover 变强调色。
- **Project 页**：每个项目一个专属图标，图标名存在 `sub_web.icon` 列里，**值就是 heroicons 官网上的 kebab 名**（`bolt`、`squares-2x2`、`puzzle-piece`）。`src/components/heroIcon` 把 `24/outline` 全部 324 个图标注册成一张按名字查的表，并用 `next/dynamic` 拆成独立 chunk（29KB gzip，实测只被 `[lng]/project` 的 react-loadable-manifest 引用），所以**新增项目只要往数据库填个图标名，不必再发前端版本**。库里留空按分组兜底（game=`cube`、algorithm=`cpu-chip`、other=`cube-transparent`）；名字写错不报错——生产环境静默回落 `cube`，开发环境 `console.warn` 喊一声。查名单：heroicons.com，或本地 `grep -o '^export { default as [A-Za-z0-9]*Icon' node_modules/@heroicons/react/24/outline/index.d.ts`。注意 heroicons 没有 `gamepad` 这类名字，别凭直觉填。
- **About 页彩蛋**：日本=GlobeAsiaAustralia、讲师=AcademicCap、Rust 后端=ServerStack、游戏=PuzzlePiece，配色用 `sand`（该区块的暖色例外）。
- 图标属于**表现层**，不进 i18n 文案；`locales/*/about.json` 里原来的 `facts.N.emoji` 已删除。

### 2.5 一条容易踩的 CSS 规则

`globals.css` 里的自定义公共类（`.glass-panel` / `.section-shell` / `.text-gradient` / `.hairline-bottom`）**必须写在 `@layer components` 里**。

无层级的普通 CSS 优先级高于任何 `@layer`，一旦漏了 layer，Tailwind 工具类会被静默盖掉——`py-20`、`pb-16`、`hover:border-accent/50`、header 的 `border-x-0` 全都写了却不生效，页面看起来"间距莫名其妙很挤"。唯一例外是 `.frontend-slider .slick-*`：它要盖的是 slick-carousel 自己的无层级 CSS，所以必须留在 layer 外面。

同一个坑还有第二个来源：`github-markdown-css`（Work 页渲染简历正文用）。它也是无层级的，所以挂在 `.markdown-body` 上的 Tailwind 工具类**全部失效**——`mt-8` 被它的 `margin: 0` 盖掉，`leading-7` 被 `line-height: 1.5` 盖掉，`> :first-child { margin-top: 0 !important }` 还会把首个标题的上边距清零。

因此 Work 页的两条约定：

- 年份标签与正文的间距挂在 **pill 那一行的 `mb-*`** 上，不要试图给 markdown 容器加 `mt-*`。
- markdown 内部的字号、行高、标题样式只写在 `src/assets/markdown.scss` 的 `.work-markdown.markdown-body` 里（双类名提权 + 同层级），例如正文 `font-size: 14px / line-height: 1.75`。

## 3. 动效原则

- 统一缓动：`[0.22, 1, 0.36, 1]`（easeOutQuint 风格），全站所有 framer-motion 动画共用，保证"手感一致"。
- 入场动效只做一次：`whileInView` + `viewport={{ once: true }}`，滚动到视口时淡入上移，避免反复闪动。
- 交错（stagger）：列表项按 `index * 0.06~0.08s` 延迟入场。
- 悬停反馈：卡片 `-translate-y` + 边框变 accent + accent 辉光阴影；导航项用 `layoutId` 共享元素动画移动下划线。
- 持续动效只有三处，都有意义：
  - WebGL 星空（背景，鼠标视差 + 滚动视差）
  - Hero 打字机（身份轮播）
  - 滚动引导的鼠标滚轮 icon

## 4. 各页设计意图

### Home（`/[lng]/home`）
- Hero 占满一屏：eyebrow（身份标签）→ 双行大标题（"从游戏引擎 / 到工业可视化"，第二行渐变）→ 打字机轮播五个身份 → 一段自述 → 双 CTA（实心渐变 = 主路径"查看经历"，玻璃描边 = 次路径"浏览项目"）→ 滚动引导。
- 数字条：4 个滚动计数器（进入视口才开始计数），一眼传达资历。
- 小项目入口：后端 `sub-webs` 数据渲染成 5 张小卡，链接补全为线上绝对地址。

### Work（`/[lng]/work`）
- **技能星图**：替代原词云。词云信息密度低且不可读，改为按权重分三档字号的技能标签流（数据仍来自 `word-clouds` API），保留数据源但提高可读性。
- **章节时间线**：左侧粘性导航（年份 + 发光圆点，IntersectionObserver 滚动监听高亮当前章节，点击平滑跳转）；右侧章节卡片（大号半透明编号、年份 pill、Markdown 正文暗色主题适配）。
- **人生间章**：检测到"日本/流浪"关键词的条目自动切换为 sand 暖色主题卡片，导航里也标注 `✦ 人生间章`。

### Project（`/[lng]/project`）
- 按领域分组：小游戏 / 算法可视化 / 其他。图标策略见 §2.4（每个项目一个专属线性图标）。
- **文案与元数据全部来自服务端**（2026-09-29 完成接管）：`sub_web` 表的 `description` / `tags`(JSON) / `group_name` / `icon` 四列由 `sub-webs` 接口返回，前端不再有任何本地兜底映射。`group_name` 用 ENUM 约束为 `game/algorithm/other`——分组是精确字符串匹配渲染的，写错值会让那张卡片**整张消失**，所以约束建在库上而不是靠人工小心。`icon` 存 heroicons 官网的 kebab 名，前端已全量注册 324 个图标并独立分块（见 §2.4），**新增项目只改数据库、不用发前端版本**；留空按分组兜底，名字写错则回落 `cube`（开发环境会 warn）。
- **项目描述只有中文**：库里单列存储，所以 `/en/project` 的卡片内容也是中文，页面骨架（标题、分组名、Play now）仍是英文。这是刻意取舍——5 张卡片不值得为它维护双语列。
- 卡片：线性图标 + 编号 + 标题 + 一句话介绍 + 技术标签 + 鼠标跟随聚光灯（`SpotlightCard`，radial-gradient 跟随 `--mx/--my`）。

### About（`/[lng]/about`）
- 三段自述（`//` 注释符号开头，工程师梗）+ 数字面板。
- 轨迹速览：5 行极简时间线，链接到 Work 页读全文。
- 彩蛋事实：4 张卡（日本流浪 / 讲师 / Rust 后端 / 游戏手艺），用 sand 暖色作区块标记与图标色，区别于其他区块。
- 联系 CTA：底部发光面板，GitHub + 邮件。
- **所有文案都是我基于你的经历写的初稿，在 `locales/*/about.json`，请逐句核对**，特别是公司英文名（Huayi Tianxin / Anren Mindz / Xianhui Intelligence 是音译，可改）。

### Frontend（`/[lng]/frontend`）
- 保留原有三个挑战 demo，仅统一页头样式和卡片容器（玻璃面板 + accent 辉光 hover），轮播改为 3/2/1 列响应式。

## 5. 背景：WebGL 星空

`src/components/starBackground/index.tsx`，Three.js 实现：
- 三层粒子（远 1600 粒 / 中 600 / 近 140），加色混合。**粒子必须挂圆形 sprite 贴图**（CanvasTexture 径向渐变）——Three.js Points 默认渲染为方块，这是 v1 版"星星变方块"bug 的原因。
- 粒子配色与色板一致：暖白 `#d8dee8` 为主，少量灰蓝与 accent teal，不使用高饱和彩色。
- 鼠标视差（lerp 平滑）+ 滚动视差（三层不同速率，制造纵深）。
- `powerPreference: "low-power"`、pixelRatio 上限 2、组件卸载时完整 dispose（含贴图）。

## 6. 响应式策略

- 旧方案（1920×945 设计稿 + zoom 缩放 + 固定卡片）已整体移除，改为标准响应式：`section-shell`（max-width 1200px 居中容器）+ Tailwind 断点。
- md 以下：桌面导航换成横向滚动的 pill 导航；Work 页左侧章节导航隐藏；网格降列。

## 7. 后续可演进方向（未做）

- Hero 背景可升级为自定义 shader（星云流动），目前是粒子系统。
- Work 章节导航可加进度条（读到哪里了）。
- 项目卡片可加截图预览（需要为每个子项目准备 og-image）。
- 移动端可加汉堡菜单替代横滚导航（当前横滚够用）。
