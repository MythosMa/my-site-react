# 改造记录（2026-09-29）

分支：`redesign/ai-era-2026`（基于 `develop` 的 `8ac8ef8`）
配套文档：[design.md](./design.md)（设计理念说明书）

## 提交清单

| Commit | 内容 |
|---|---|
| `cd9d0dc` | 依赖全量升级 + three.js + 开发环境 API 接入线上服务器 |
| `6daa66c` | 全站重设计（布局/Hero/Work/Project/About/Frontend） |
| （后续） | 移动端导航、THREE.Timer 修复、文档 |

## 1. 依赖升级

| 包 | 旧 → 新 | 破坏性变更处理 |
|---|---|---|
| next / eslint-config-next | 16.0.7 → 16.3.6 | 无 |
| react / react-dom | 19.2.1 → 19.3.0 | pnpm overrides 同步改为 19.3.0 |
| antd | 6.2.2 → 6.6.5 | 无（并新增 ConfigProvider 暗色主题） |
| tailwindcss | 3.x → **4.3.3** | `@tailwind` 指令 → `@import "tailwindcss"`；主题迁到 CSS `@theme`；postcss 插件改 `@tailwindcss/postcss`；删除 `tailwind.config.ts` |
| framer-motion | 11 → 13 | API 兼容，无需改动 |
| i18next / react-i18next | 23/14 → 26/17 | 无感升级 |
| react-cookie | 7 → **8** | `useCookies` 必须在 `<CookiesProvider>` 内 → 新增 `src/app/providers/cookiesProvider.tsx`（客户端组件，服务端 layout 不能直接 import react-cookie） |
| typescript | （被 pnpm 拉到 7.0.2）→ **锁回 5.9.3** | TS7 与 typescript-eslint peer 冲突 |
| eslint | （被拉到 10）→ **锁回 9.x** | eslint-config-next 尚不支持 10 |
| axios | 1.13 → 1.20 | 新版 `instance.request<unknown, T>` 类型不兼容 → `request.ts` 改为 cast |
| sass | → 1.105 | `@import` 弃用 → `styles.scss` 改 `@use` |
| three | **新增** 0.186 | WebGL 星空背景 |

**移除的依赖**：`mobx`、`mobx-react-lite`（全站无使用）、`@isoterik/react-word-cloud`（词云被技能标签流替代）、`styled-components`（仅 frontend 页一处用到，且会造成 SSR 类名 hash 不一致，见 §7）。

## 2. 结构性改动

### 移除：单卡片 zoom 布局
- 旧方案：1920×945 设计稿 + `--mainZoom` CSS 变量缩放 + 固定 20:9 卡片 + `overflow-hidden`，无法滚动。
- 涉及删除：`src/app/[lng]/index.module.scss`、`antdProvider.tsx` 里的 resize/zoom 逻辑、MobX stores（`src/stores/`、`mobxProvider.tsx`）、`src/components/header/tab/`、旧星空 SCSS。
- 新方案：标准响应式滚动布局，`section-shell` 容器（max-width 1200px）。
- 兼容处理：`--mainZoom` 变量保留为 `1`（frontend 页 light-button 还在读它），并给 parseFloat 加了 `|| 1` 兜底。

### 新增：设计系统
- `src/app/globals.css`：`@theme` 色板 tokens + 公共类 `.text-gradient` / `.glass-panel` / `.section-shell` / `.hairline-bottom`。（v1 初版用 cyan/aurora/amber 彩虹系，v2 已换成降饱和单色系，见 §6；当前 token 为 void/abyss/surface/surface-2/hairline/ink/ink-dim/ink-faint/accent/accent-bright/sand）

### 新增/重写组件
| 文件 | 说明 |
|---|---|
| `src/components/starBackground/index.tsx` | 重写：SCSS box-shadow 星空 → Three.js 三层粒子 + 鼠标/滚动视差。注意用 `THREE.Timer`（`THREE.Clock` 已弃用） |
| `src/components/header/index.tsx` | 重写：sticky 玻璃导航、`layoutId` 下划线动画、链接带 lng 前缀、md 以下横滚 pill 导航 |
| `src/components/footer/index.tsx` | 重写：数据驱动的社交链接 + 暗色样式，备案信息保留 |
| `src/components/counter/index.tsx` | 新增：进入视口播放的数字计数器（Home/About 共用） |
| `src/app/providers/cookiesProvider.tsx` | 新增：react-cookie v8 所需 |
| `src/app/providers/antdProvider.tsx` | 重写：去掉 zoom 逻辑，加 antd 暗色主题（v1 主色 #22d3ee → v2 改为 #6fa8a0） |

### 页面
| 页面 | 改动 |
|---|---|
| `[lng]/layout.tsx` | 滚动叙事结构：固定 WebGL 背景 + sticky header + main + footer |
| `[lng]/home/page.tsx` | 重写：Hero（渐变大标题/打字机/CTA/滚动引导）+ 数字条 + sub-webs 项目卡。子站链接补全为 `https://www.mythosma.com` 绝对地址（原相对路径在线上会 404） |
| `[lng]/work/page.tsx` | 重写：技能星图（word-clouds 数据分档展示）+ 粘性章节导航（scroll-spy）+ 章节卡片；"日本/流浪"条目自动识别为 amber 间章主题 |
| `[lng]/project/page.tsx` | 重写（原为空壳）：分组卡片网格 + 鼠标聚光灯效果；未登记项目自动进"其他"分组 |
| `[lng]/about/page.tsx` | 重写（原为空壳）：自述 + 数字面板 + 轨迹速览 + 彩蛋事实 + 联系 CTA |
| `[lng]/frontend/page.tsx` | 样式统一：新页头 + 玻璃卡片容器 + 3/2/1 响应式轮播；三个 demo 本体未动 |

### i18n
- 新增 namespace：`work.json`、`project.json`、`about.json`（cn/en 各一份）。
- 重写：`home.json`（cn/en）。
- `frontend.json` 增加 `eyebrow` key。
- **所有新文案均为 AI 初稿，需人工核对**（尤其 About 的自述与公司英文名、Project 的项目描述）。

### 环境
- `.env.development`：`NEXT_PUBLIC_BASE_URL` 指向线上 `https://www.mythosma.com/my-site-server-rust`（本地 Rust 后端不跑也能开发），注释里保留了切回本地的方法。经 `next.config.mjs` 的 `/dev-api` rewrite 生效。
- `.env.production` 未动。

## 3. 验证情况

- `pnpm build`：通过，15 个静态路由全部生成（cn/en × 5 页 + 根）。
- 浏览器（无头快照 + console）验证：
  - Home：hero/打字机/项目卡（sub-webs API 数据）渲染正常，控制台无错误。
  - Work：6 个章节、间章标记、技能星图（word-clouds API）全部正常。
  - Project：5 个项目按 3+2 分组渲染正常。
  - About（en）：文案、时间线、彩蛋、CTA 正常。
  - Frontend：三个 demo 正常。
  - `/` → `/cn/home` 307 重定向正常。
- **未做**：真实浏览器窗口的视觉走查（截图工具不可用）。建议你 `pnpm dev` 后打开 http://localhost:3000/cn/home 亲眼看一遍，重点检查：渐变大字效果、动效节奏是否舒服、移动端（DevTools 手机模拟）布局。

## 4. 已知遗留 / 下一步

1. 视觉走查后可能需要微调（字号、间距、动画时长都在各 page.tsx 顶部常量或 Tailwind 类里，好改）。
2. About / Project 文案人工核对。
3. ~~`request.ts` 里的 token/401 登录逻辑是死代码~~ → 已在 v3 清理（见 §7）。
4. 上线流程沿用 `.docker/deploy.sh`（未改动）。合并路径建议：`redesign/ai-era-2026` → `develop` 验证 → `master`。
5. Work 页后端数据里最后一段写的是"2023.08 – 2026.04｜先汇智能"，如果仍在职，记得更新 Rust 后端数据库里的这条记录（前端无需改）。
6. ~~后端接管 Project 文案（description/tags/group）后，删掉前端兜底~~ → 已在 v6 完成（见 §10）。
7. ~~`work` 表的 `year` 与正文日期不一致~~ → 2026-09-29 已修（本地与生产同步核对过 `/works`，翡翠教育那条已从 `2014-2016` 改成 `2014-2015`）。唯一保留的差异是 `year = '2012-2014'` 对应正文 `2011.12 – 2014.04`，起始差一个月，四舍五入到 2012 可接受，不再改。
8. v7 之后要在 DBeaver 执行一次 `sub_web.icon` 的值迁移（`grid` → `squares-2x2`）并重写该列注释，否则 Tetris 那张卡一直是兜底的 cube（见 §11.6）。

## 5. 回滚方式

改造全部在 `redesign/ai-era-2026` 分支，`develop` 未动：

```bash
git checkout develop   # 即回到改造前状态
```

## 6. v2 修订（2026-09-29，用户走查反馈）

1. **配色去"AI 感"**：废弃 cyan/aurora/magenta 彩虹系，全站改为降饱和单色系——唯一强调色 `accent #6fa8a0`（灰调 teal）+ `accent-bright` hover 态；暖色 `sand #c2a878` 仅用于间章/彩蛋/其他分组。类名全部改用语义 token（`text-accent`、`border-accent/50`…），以后换色只改 `globals.css` 的 `@theme`。`.text-gradient` 改为白→灰 teal 微渐变。antd 主色、markdown 适配、聚光灯辉光同步更新。
2. **项目卡片图标**：emoji → heroicons 24/outline 线性图标，按分组统一（game=Sparkles、algorithm=Beaker、other=Cube），默认色 `ink-faint`、hover 变 `accent`。
3. **服务端接管预留**：`SubWebDto` 扩展可选字段 `description` / `tags` / `group`；Project 页渲染时服务端字段优先，缺省回落本地 `PROJECT_META` + `locales/*/project.json`（i18n 的 group 标签改为 `group.game/algorithm/other` 结构）。后端补齐字段后，前端兜底映射可整体删除。
4. **前端小挑战布局修复**：根因是旧布局固定卡片高度被移除后，`SlickItem` 内部 `h-1/2` 百分比高度塌陷 + slick-carousel 被升到未验证的 2.0.0。处理：轮播容器给明确高度（440/480/520px 响应式），slick-carousel 降回 1.8.1，箭头颜色随 accent。
5. **星空方块修复**：Three.js `Points` 默认渲染方形 sprite，为 `PointsMaterial` 增加 CanvasTexture 径向渐变圆形贴图（卸载时 dispose），粒子配色同步降饱和。
6. **移动端自适应**：`section-shell` 移动端 padding 16px；hero 标题 76px→64px（移动端 36px）；header 在 md 以下为横滚 pill 导航；Work 章节导航移动端隐藏；各网格 1/2/3 列响应式。

## 7. v3 修订（2026-09-29，工程卫生）

这一轮不改视觉，只清掉 Next 16 / React 19 下暴露出来的历史问题。`pnpm lint`（脚本已从失效的 `next lint` 改为 `eslint src`，并补上 flat config `eslint.config.mjs`）从 5 errors + 6 warnings 降到 0。

| 位置 | 问题 | 处理 |
|---|---|---|
| `components/header` | 用 state + effect 从 pathname 推导当前页（`set-state-in-effect`，多一次渲染） | 改为渲染期直接推导：`pathname.split("/")[2] \|\| "home"` |
| `home/page.tsx` Typewriter | effect 体内同步 setState | 收尾分支包进 `setTimeout`，顺带多了 320ms 停顿 |
| `app/i18n/client.js` | 同上（官方 app-router 示例写法） | 改为 React 认可的"渲染期修正 state"，少一个 effect |
| `frontend/twitter-heart` | `Array.from(..., () => useRef())` 在回调里调 Hook，违反 Hooks 规则；另有 3 个 ref cleanup 警告 | 删掉全部 ref + `addEventListener` effect，改用 React 合成事件 `onAnimationEnd`；state 数组不再原地修改 |
| `components/languageSwitcher` | 直接赋值 `window.location.pathname`（整页刷新，且被判为修改外部值） | 改用 `useRouter().push()` + `usePathname()`，客户端路由切换；点击处理从 label 内层 div 提到 menu 的 `onClick`，整行可点 |
| `hooks/useRequest` | `loading` 闭包过期导致并发去重失效 | 改用 `useRef` 做在途标记 |
| `api/request.ts` | 401 弹窗 + `window.location.href = "/login"` 是死代码（站点无登录页），且业务错误码返回 `undefined` 会让 `data.filter` 崩 | 删除 token 拦截器/401 分支；业务错误统一 `Promise.reject`，由 `request` 的 catch 提示，`useRequest` 回落到 `defaultValue` |
| `api/auth/auth.ts`、`constant/request/` | 全站无引用的登录接口与 token key | 删除 |
| `frontend/page.tsx` | styled-components 的类名 hash 在 SSR/CSR 不一致，控制台报 hydration mismatch | 全站仅此一处用 SC → 移除 `styled-components` 依赖，slick 覆写移到 `globals.css` 的 `.frontend-slider`（两级特异性，不依赖样式表加载顺序）；slick 的 CSS 也从全局 layout 收敛到 frontend 页按需加载 |
| `components/footer` | 备案图标 36×40 被写成 14×14，Next Image 警告 | 按原比例 13×14，并显式给 `style` |

验证：`pnpm lint` 0 问题、`tsc --noEmit` 通过、`pnpm build` 15 路由全绿；浏览器实测 frontend 页控制台干净（hydration 报错与图片警告消失）、轮播高度 440 正常、twitter-heart 点击后动画链照常推进到 `heart-is-click`、中英文切换 `/cn/frontend` → `/en/frontend` 且 cookie 同步。

### 7.1 追加：轮播的响应式其实是失效的

排查移动端布局时发现 react-slick 的 `responsive` 属性形同虚设——`slider.js` 的 `media()` 只注册 matchMedia 监听、**不在挂载时执行一次**，所以首屏永远用默认 `slidesToShow`，只有窗口 resize 跨越断点后才会纠正。手机上打开就是 3 列挤在 375px 里。

处理：删掉 `responsive`，改用 `useSyncExternalStore` 订阅 resize 自己算（`<768 → 1`、`<1280 → 2`、否则 3），`getServerSnapshot` 返回 3 以保证 SSR/水合一致。同时把 slick 默认挂在容器外侧的箭头（`left/right: -25px`）收进容器内，消除移动端 9px 横向溢出。

复测 591px：单张全宽 559px、箭头可点且切到下一张、`scrollWidth === innerWidth`、控制台无报错。

## 8. v4 修订（2026-09-29，第二轮走查反馈）

用户反馈：footer 间距偏紧、项目图标不该按分组重复、About 彩蛋还在用 emoji。

1. **根因不只是 footer**：`globals.css` 里的自定义类没写进 `@layer`，无层级 CSS 优先级高于所有 layer，导致 Tailwind 工具类被静默盖掉——footer 的 `py-10`、各页的 `pb-16`、home 的 `py-20`、header 的 `border-x-0 border-t-0`、卡片的 `hover:border-accent/50` 写了但全都没生效。处理：`html/body/:root/滚动条` 归入 `@layer base`，`.text-gradient` / `.glass-panel` / `.hairline-bottom` / `.section-shell` 归入 `@layer components`；`.section-shell` 的 `padding: 0 16px` 改成 `padding-inline`，纵向留白完全交给工具类。`.frontend-slider .slick-*` 刻意留在 layer 外（它要盖的是 slick-carousel 的无层级 CSS）。
2. **footer 间距**：内边距 `py-8 md:py-10`（原 `py-10` 且不生效，实际为 0）、社交链接 `gap-5 md:gap-8`、备案行 `gap-3 md:gap-8`、上边距 `mt-8 md:mt-12`。移动端实测：边框线以上留白 96px（与修复前观感一致），footer 内部上下各 32px，整体高 241px。注意各页容器自带 `pb-16`，调 footer 上边距时要把它算进去。
3. **项目图标去重**：由"按分组一个图标"改为"每个项目一个专属图标"——Run Game=Bolt、Mess Game=Sparkles、Tetris=Squares2X2、A Star=Map、Game of Life=Beaker；后端将来新增的项目按分组兜底（game=Cube、algorithm=CpuChip、other=CubeTransparent）。图标改为字符串名 → `ICONS` 表查组件，因此 `SubWebDto` 再预留一个 `icon?: string` 字段，服务端可直接指定。
4. **About 彩蛋去 emoji**：4 张卡改用 heroicons 线性图标（GlobeAsiaAustralia / AcademicCap / ServerStack / PuzzlePiece），统一 `h-7 w-7`，颜色用该区块的 sand（默认 70% 透明度，hover 满色）。`locales/{cn,en}/about.json` 里的 `facts.N.emoji` 字段已删除——图标属于表现层，不进文案。

验证：`eslint src` 0 问题、`tsc --noEmit` 通过、`pnpm build` 全绿；591px 下逐页复测 home/work/project/about/frontend，`scrollWidth === innerWidth`（frontend 页 track 溢出被 `.slick-list` 的 overflow 裁掉，不产生页面滚动），header 滚动后只剩底边框，5 个项目图标 path 各不相同，About 页全文无 emoji，控制台无报错。

## 9. v5 修订（2026-09-29，第三轮走查反馈）

用户反馈：Work 页每个章节的"年份标签"与下方标题贴得太近，间距要放大。

1. **`mt-5 → mt-8` 改了没用，实测间距是 0px**。原因是 Work 页正文用 `github-markdown-css` 渲染，它也是无层级样式：`.markdown-body { margin: 0 }` 盖掉了 Tailwind 的 `mt-8`，`.markdown-body > :first-child { margin-top: 0 !important }` 又把首个 `h2` 的上边距清零。同理容器上原本写的 `leading-7` 也是死的，实际行高一直是 github 的 `1.5`（14px 字号 → 21px）。
2. **修法**：把间距从 markdown 容器挪到 pill 那一行——`<div className="mb-8 flex flex-wrap items-center gap-3">`；markdown 容器只保留 `markdown-body work-markdown`，删掉无效的 `mt-5 text-[14px] leading-7`。行高与字号写进 `src/assets/markdown.scss` 的 `.work-markdown.markdown-body`（双类名提权，同层级才能盖住 github 的规则），补上 `line-height: 1.75`，把 §2.2 承诺的正文行高真正落地。
3. **实测**：pill 行底边 → 正文顶边 32px，正文 computed `line-height: 24.5px`（14px × 1.75），控制台无报错。
4. 该踩坑规则已写入 `docs/design.md` §2.5（无层级 CSS 的两个来源：自己的 `globals.css` 与第三方 `github-markdown-css`）。

验证：`eslint src` 0 问题、`tsc --noEmit` 通过、`pnpm build` 15 条路由全绿。

## 10. v6 修订（2026-09-29，Project 数据服务端接管完成）

`sub_web` 表从 3 列扩到 7 列，Project 页的文案与元数据不再有任何前端兜底。

1. **表结构**（DBeaver 手工维护，后端仓库无 migrations 目录）：新增 `description TEXT`、`tags JSON`、`group_name ENUM('game','algorithm','other')`、`icon VARCHAR(32)`，全部可空。
   - `tags` 用 JSON 而不是逗号分隔的 VARCHAR：MySQL 没有数组类型，JSON 列能校验合法性，Rust 侧也能直接反序列化成 `Vec<String>`。
   - `group_name` 不叫 `group`：`GROUP` 是 MySQL 保留字。用 ENUM 而不是 VARCHAR，因为前端分组是**精确字符串匹配**渲染的（`GROUP_ORDER.map` + `filter`），值写错的项目卡片会静默消失，ENUM 在写入阶段就拦住。
   - `icon` 存字符串图标名而非组件，可选值见 project 页 `ICONS` 表；表外的名字或空值按分组兜底。
2. **Rust 后端**（`~/workroom/rust/my-site-server-rust`，分支 `main`）：
   - `models/sub_web.rs` 新增四个 `Option` 字段，全部带 `skip_serializing_if = "Option::is_none"`，NULL 时字段不出现在 JSON 里。
   - `tags` 必须写成 `Option<Json<Vec<String>>>`——MySQL JSON 列**不能**直接映射 `Vec<String>`，要包 `sqlx::types::Json`；它是 `#[serde(transparent)]`，出参仍是纯数组。
   - `group` 字段用双 rename：`#[sqlx(rename = "group_name")]` 对上列名，`#[serde(rename = "group")]` 对上 `SubWebDto.group`。
   - `api/sub_web.rs` 的 SELECT 是显式列名，四个新列都得补进去（`FromRow` 按名匹配，少一列就运行时报错）。
   - **`Cargo.toml` 不用改**：一开始以为要给 sqlx 加 `json` feature，实测发现 sqlx 的 `default = ["any","macros","migrate","json"]` 本来就带，删掉显式声明照样编译通过。
3. **前端清理**：删掉 `project/page.tsx` 的 `PROJECT_META` 整张映射，`resolveGroup` 简化为 `item.group ?? "other"`，`resolveIcon` 简化为 `item.icon ?? GROUP_ICONS[...]`；`locales/{cn,en}/project.json` 的 `projects` 段（5 个项目 × 2 语言的 description/tags）整体删除。`GROUP_ICONS` 和 `ICONS` 保留，它们是 icon 的兜底与查表，不是文案兜底。
4. **语言取舍**：`description` / `tags` 库里单列存储，所以 `/en/project` 的卡片内容是中文，页面骨架仍走 locales 是英文。用户明确选择"只保留中文"，不拆双语列。
5. **本地联调链路**：后端 `RUN_ENV=development cargo run` 起在 :8001（`config.rs` 靠 `RUN_ENV` 决定加载哪个 `.env.*`）；前端 `.env.development` 的 `NEXT_PUBLIC_BASE_URL` 指向 `http://localhost:8001`，请求路径是 `/dev-api/xxx` → 307 补 lng 前缀 → `/{lng}/dev-api/xxx` → `next.config.mjs` 的 rewrite → :8001。注意 `.env.development` **在版本库里**（`.gitignore` 没排除），联调完要改回线上地址再提交。

验证：本地库 + 本地后端 + 本地前端全链路实测，`/sub-webs` 返回 5 条记录四字段齐全；`/cn/project` 与 `/en/project` 各 5 张卡，分组正确（小游戏 3 / 算法可视化 2），5 个图标 path 互不相同且都不是 `GROUP_ICONS` 的兜底图标（证明 `item.icon` 真的在驱动渲染），无 i18n key 泄漏，`scrollWidth === innerWidth`；`/cn/home` 的项目入口 5 条正常（它只用 `id/name/url`，不受影响）；`/cn/work` 6 段、v5 修的 32px 间距未被破坏；控制台无报错。`eslint src` 0 问题、`tsc --noEmit` 通过、`pnpm build` 15 条路由全绿。

## 11. v7 修订（2026-10-01，图标改为数据库全权决定）

用户指出 v6 的设计不自洽：`icon` 虽然由服务端返回，但前端只认硬编码的 8 个别名，**新增项目想换个图标仍然必须发一次前端版本**。

1. **旧别名与 heroicons 官方名对不上**：`grid` 其实是 `squares-2x2`、`transparentCube` 是 `cube-transparent`、`cpu` 是 `cpu-chip`。别名是自己起的，导致"去官网抄个名字填库"这条最自然的路走不通。
2. **改法**：新建 `src/components/heroIcon/index.tsx`，`import * as heroicons from "@heroicons/react/24/outline"` 全量注册 324 个图标，key 是由组件名转出的官方 kebab 名；`project/page.tsx` 删掉 8 个 import 和整张 `ICONS` 表（v6 §10.3 说保留的那张表，这里删掉了），改用 `next/dynamic(..., { ssr: false })` 懒加载 `<HeroIcon name={...} />`。此后数据库填任何 heroicons 名字都直接生效。
3. **命名转换是逐一对齐过的，不是想当然**：四条正则（acronym 边界 / 小写→大写 / 小写→数字 / 数字→大写且后接小写）。用 GitHub API 拉 heroicons 仓库 `src/24/outline` 的 324 个官方 svg 文件名做全量比对，**324/324 一致、零例外、零硬编码覆盖**。带数字的 18 个名字是唯一的坑：`H1Icon → h1` 不拆而 `Bars2Icon → bars-2` 要拆，`Squares2X2Icon → squares-2x2` 而 `Square3Stack3DIcon → square-3-stack-3d`——第一版规则在这 18 个里错了 13 个。
4. **分块代价实测**：全量注册让 tree-shaking 失效，所以必须靠 `next/dynamic` 隔离。构建产物里图标 chunk 是 `1k-65m7m6u062.js`，raw 209KB / **gzip 29KB**（332 个 `d:"` 属性），`grep -rl` 查引用结果**只有 `[lng]/project/page/react-loadable-manifest.json`**，其它页面不受影响；`HeroIcon` 自己的 wrapper chunk 仅 8.3KB。
5. **失败可见性**：图标名写错时页面不报错（长得和兜底一样），所以组件里加了开发环境 `console.warn`；生产环境仍回落 `cube`，不破版。
6. **遗留的数据库改动**：`icon = 'grid'`（Tetris，id=4）不在官方名单内，要改成 `squares-2x2`；`cpu` / `transparentCube` 库里没有（只是旧前端兜底键），前端 `GROUP_ICONS` 已换成 `cube` / `cpu-chip` / `cube-transparent`。列注释也要重写，否则下次没人知道该填什么。

验证：`eslint src` 0 问题、`tsc --noEmit` 通过、`pnpm build` 15 条路由全绿。浏览器实测 `/cn/project`：5 张卡的 svg 均为 `viewBox="0 0 24 24"`、`fill:none`、`stroke:rgb(93,102,115)`、28px；bolt / sparkles / map / beaker 四个 path 与官方一致，Tetris 因库里仍是 `grid` 回落成 cube，控制台如期打出 `[HeroIcon] 未知的图标名 "grid"`（StrictMode 双渲染，两条）。抽查 `puzzle-piece` / `rocket-launch` / `wrench-screwdriver` / `h1` / `square-3-stack-3d` 全部命中；`gamepad`（heroicons 根本没这个图标）与乱填的名字正确未命中。

## 12. v8 修订（2026-10-08，ATLAS · 全站推翻重做）

用户反馈："当前的页面 AI 味非常明显，与很多 AI 直接生成的页面设计高度相似"，"需要结合我个人情况重新设计 UI，让网站独特一些"，"需要保留星空背景，其他请发挥"。随后追加三条：**整体偏冷、颜色不要太割裂**；**不要头像，只显示经历**；**除接口提供的文案外，项目内 AI 味重的文本要改**。

这一轮不是改样式，是把 v1~v7 的视觉语言整体作废，换成从"这个人是谁"推导出来的一套。设计说明书 `docs/design.md` 已按新语言重写（v7 章 → ATLAS 章），本节只记改动与踩坑。

### 12.1 AI 味的根因：九条品类默认值同时叠在一起

不是配色丑，是每一处都取了"这个品类的中位数选择"，叠起来就成了模板：

1. 玻璃拟态卡片（半透明 + blur + 1px 白边）
2. 深色底 + 单一霓虹强调色 + 强调色辉光阴影
3. 渐变大标题（青→紫→品红，v2 收敛成白→teal 但仍是渐变）
4. 圆角 `rounded-2xl` 全站统一
5. hover 一律 `-translate-y` 上浮
6. 入场一律 fade + 上移 + `index * 0.07s` 交错
7. 页头一律 eyebrow 小字 + 超大标题 + 一句副标题
8. 数字一律滚动计数器
9. 技能一律"按权重分档字号"的标签流

任何一条单独出现都不算问题，九条同时在就是签名。**改法不是替换其中几条，而是换掉推导起点**：主语从"一个深色科技感个人站"换成"一个做过游戏引擎、现在写 Rust 的图形工程师的作品集"，再问这类人手里最熟的视觉物是什么——**引擎美术的 sprite sheet / texture atlas，和工程图纸的线型系统**。两者合成本轮的概念 ATLAS（图集）。finesse 的骰子（`die_roll: 45`）也落在这两个意象上，不是事后附会。

### 12.2 强调色改成了"线型"，不是一个颜色

这是回应"偏冷、不要割裂"的核心决策：**全站只有一个冷青色相 `signal #7fa8c4`，而且它只用来标"当前选中/当前悬停"；层级和状态靠线型区分，不靠色相。**

| 线型 | 含义 | 站点上的用途 |
|---|---|---|
| 粗实线 1px `hairline` | 可见轮廓 | `.frame` 本体边框 |
| 虚线 `dashed` | 隐藏边 | 人生间章整帧、裁切线选中态 |
| 点线 `dotted` | 引线 / 中心线 | `.rule-leader`、About 爆炸图轴线、导航未选中态下划线 |
| `signal` 实线 | 选中 | 帧裁切线由虚变实 + 染色，导航下划线 |

关键约束：**`signal` 永远和线型变化同时发生**，从不单独靠颜色表态。所以色觉障碍用户和灰度打印都读得出选中态。`.frame::before` 的裁切线 hover 时 `border-style: dashed → solid` 且 `border-color → signal`，帧本体不动——**不上浮、不发光**，第 5 条默认值就此删掉。

色板去暖：`void #05070b` / `abyss #080b12` / `surface #0a0e15` / `surface-2 #0f1520` / `raise #141c28` / `hairline #1e2a3a` / `hairline-soft #16202c` / `ink #e7ecf3` / `ink-dim #9aa8ba` / `ink-faint #7b8899` / `signal #7fa8c4` / `signal-dim #3d5468`。**`sand` 暖色删除**，间章不再用暖色区分，改用虚线（§12.2 表）。

对比度实测（`void` 底）：`ink` 16.98:1、`ink-dim` 8.34:1、`signal` 7.97:1、`ink-faint` **5.59:1**。`ink-faint` 是从旧的 `#5d6673` 提上来的——旧值实测 3.47:1，14px 正文用它是**不过 AA 的**，v1~v7 一直没过。

圆角全部归零：`.frame`、标签、按钮、卡片一律直角，`markdown.scss` 里的 `border-radius` 也清零。这是"图纸/图集"语言最直接的体现，也顺手干掉了第 4 条默认值。

### 12.3 Hero 引擎：Canvas 2D sprite sheet（`src/components/frameStrip/index.tsx`）

星空背景按用户要求保留（Three.js 三层粒子不动，只把粒子配色里的 accent teal 换成 `signal`）。新增的前景引擎是一块 **4×3 = 12 帧的图集**，画一个线框立方体在斜二测投影下逐帧旋转：

- 正交投影 + `TILT = -0.42` 弧度，6 个面按外向逆时针绕序 `[[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]]`，可见性判据是旋转后法向的 `ux*wy - uy*wx > 0`。
- **实线 = 可见边，`setLineDash([2,3])` = 隐藏边**——就是把工程图的线型系统做成了动画本体，和 §12.2 是同一套语法，不是装饰。
- 当前帧那一格：1px `signal` 内框（inset 3.5）+ 9px 角标 + 2px 顶点方块 + `F0N` 编号；格间是虚线裁切线，模拟图集切分。
- 播放头 `nextIndex() = hoverIndex ?? (clock + scrollStep) % FRAMES`：`clock` 每 320ms +1（约 3fps，**刻意的低帧率**，像翻帧而不是丝滑动画）；滚动按 `Math.floor(scrollY / innerHeight) * 3` 追加步进。
- **这里偏离了 Design Read 的承诺**：原话是"滚动时逐帧播放"（纯 scrub），实现成了"自动播放 + 滚动追加"。理由是纯 scrub 在不滚动的首屏会是静止的，而 hero 需要一点活气；代价是滚动不再是唯一的驱动源。
- 工程细节：`ResizeObserver` + DPR 上限 2；`document.fonts.ready.then(render)` 等字体就位再画（否则 `F0N` 编号会先用回落字体画一遍）；pointer 事件用 `matchMedia("(hover: hover) and (pointer: fine)")` 门控，触屏不挂 hover；卸载时 interval / rAF / observer / 事件全清。
- `prefers-reduced-motion` 时 `clock` 初始为 6 且不推进——停在固定一帧，不是黑屏。
- 无障碍：外层 `role="img" aria-label`，canvas 本身 `aria-hidden`，旁边有 `F0N / 12` 的文字读数。

### 12.4 五个页面的重建要点

统一页头改成**图纸标题栏**：`SHEET 0N / 05` + 站点名 + `.rule-leader` + 年份区间，取代第 7 条默认值（eyebrow + 渐变大字）。渐变类 `.text-gradient` 已删除，H1 用纯色 `ink` + 第二行 `ink-dim` 表达层次。

- **Home（SHEET 01）**：左文右图，`md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]`。主 CTA 是 `.frame` 方块按钮 + `.reg-cross` 定位十字，次 CTA 降级为点线下划线文字链（不再是"玻璃描边胶囊"）。FrameStrip 装在 `.frame p-3` 里配 `PLATE 01` 图注行。身份轮播打字机删掉，改成 5 格**零件表**（`border-t/border-l` 在容器、`border-r/border-b` 在格子，最后一格 `last:col-span-2 md:last:col-span-1` 补齐）。数字条保留计数器（第 8 条默认值里唯一留下的——数字确实要数一下才有分量），但外观改成 4 格 hairline 表格，字体从 mono 换成 display。子项目入口改成 `.frame` 卡，`tags.join(" / ")`，`打开 ↗` 常驻可见（原来是 hover 才出现，触屏上等于不存在）。
- **Work（SHEET 02）**：**技能"星图"作废**。原来的分档字号是把词频当熟练度在演——接口返回的是 `word-clouds` 的计数，不是能力评级，用字号大小暗示"这个技能强"是数据说谎。改成诚实的三栏**频次表**：`编号 · 词 · 点线引线 · 数值`，并注明数据来源是简历词频。粘性章节导航的圆点改成**方块**（`active ? "border-signal bg-signal" : "border-ink-faint bg-transparent"`）。章节卡 `.frame p-6 md:p-9`，间章用 `.frame-hidden-edge`（虚线边框）+ 文字 `[ 人生间章 ]`，**不再用 sand 暖色**。`scrollIntoView` 按 reduce 切 `auto/smooth`。v5 修的间距规则仍然有效（间距挂在 pill 行的 `mb-*`，不挂 markdown 容器）。
- **Project（SHEET 03）**：SpotlightCard（鼠标跟随聚光灯）和 hover 上浮全删——聚光灯效果是第 1、5 条默认值的混合体。编号改成**跨分组连续**的 `01..0N`（原来是每组从 01 重新开始，读起来像两个站）。分组头 `G0N` + 名称 + 引线 + 数量。标签改成直角方框。v6/v7 的服务端接管不动：`description`/`tags`/`group_name`/`icon` 仍全部来自 `/sub-webs`，`HeroIcon` 动态分块仍生效。
- **About（SHEET 05 里的 04 号内容页）**：**头像位没有做**（用户第二条指令）。三段自述删掉，改成**技术栈爆炸图**（exploded view）：一条竖直点线轴 + 5 层，每层 `paddingLeft = 12 + index * 12` 逐级右移，各带一条水平点线引线接回轴上，末端 5px 方块。每层内容是 `L0N · 技术名 · 引线 · 年份区间 · 一句注释`，专有名词和年份写死在 `STACK` 常量里（`C++ / Cocos2d-x 2011/2014` … `Rust / axum 2023/2026`），注释走 i18n。这是骰子 45 的第二个意象。后面接 `PLATE 02` 轨迹表（5 行 `编号 · 年份 · 角色`）和 `PLATE 03` 彩蛋事实——**彩蛋从 4 张卡改成 4 行 `N01..N04` 注释条目**，无图标无卡片，第 1 条默认值在 About 页清零。联系区是 `.frame` + `EMAIL` / `CODE` 两行明细。**数字面板从 About 删除**（Home 已经有数字了，两页重复）。
- **Frontend（SHEET 04）**：只换皮，三个 demo 逻辑不动。slide 包进 `.frame` + 编号标题栏；slick-item 的分隔线改 `border-hairline-soft`，列表符号改 4px 方块。

### 12.5 顺手修掉的两个真 bug

1. **Project 分组的静默失败**（v6 §10.1 埋的雷真的炸了）：原来是 `item.group ?? "other"`，只挡 NULL，不挡大小写和空格。库里若存成 `Game` 或 `"game "`，`GROUP_ORDER.map + filter` 精确匹配不上，**那张卡整张消失且控制台无任何提示**。改成 `item.group?.trim().toLowerCase()` 后再校验是否在 `GROUP_ORDER` 里，不在则归 `other`。ENUM 约束是库侧的第一道防线，这个是渲染侧的第二道。
2. **Frontend slick-item 渲染出字面量 `0`**：`{descriptionList && descriptionList.length && (<ul>…)}`——数组为空时 `length` 是 `0`，React 会把数字 `0` 渲染出来（`""` 和 `null` 不会，`0` 会）。改成三元 `length > 0 ? <ul> : null`。

### 12.6 文案规则（回应第三条指令）

边界先划清：**接口提供的文案一个字不改**——`/works` 返回的 markdown 简历正文、`/sub-webs` 返回的 `description` / `tags` / `name` 全部原样渲染。只改项目内的 locale 文案和硬编码字符串。

七条规则（详见 `docs/design.md` §10）：不用破折号做停顿（em dash 是 AI 文风的指纹）、不用"不仅仅是…更是…"、不用"打造/赋能/闭环"、不用感叹号、不写"欢迎来到我的网站"、副标题不写成就数字（数字归数字表）、句子能短就短。`locales/{cn,en}` 下 12 个 JSON 全部按这套重写：`home.json`（删 `hero.eyebrow`，加 `plateLabel` / `plateCaption` / `projects.empty` / `projects.error`）、`project.json`（`playNow` → 打开试玩 / Play）、`work.json`（加 `skillsNote`）、`about.json`（删 `eyebrow` / `stats` / `contact.email`，加 `stackTitle` / `stackNote` / `stack.1-5.note`）、`frontend.json`、`header.json`（删未使用的 `name`，导航改 首页/经历/项目/特效/关于）。

### 12.7 删除与新增的文件

删：`locales/{cn,en}/language.json`（语言切换器从 antd Dropdown 改成一个 `Link`，不再需要文案）、`components/languageSwitcher/index.module.scss`、`[lng]/project/index.module.scss`、`[lng]/work/index.module.scss`、`[lng]/frontend/page.module.scss`、`components/slick-item/index.module.scss`。`globals.css` 里的 `.text-gradient` / `.glass-panel` / `.hairline-bottom` 三个类**不再存在**（引用点已全清，grep 零命中）。

新增：`components/frameStrip/index.tsx`（hero 引擎）、`.finesse/log.json`（finesse 的轮换记忆，已加进 `.gitignore`）。字体改为自托管：`@fontsource-variable/archivo` + `@fontsource/azeret-mono` 以 CSS 形式 import。**刻意不用 `next/font/google`**——`.docker/Dockerfile` 在容器内跑 `pnpm run build`，构建期联网拉字体会让镜像构建变得不可复现且可能失败。**不挂中文 webfont**：整套思源黑体进产物要好几个 MB，而读者设备上的 PingFang SC / 雅黑 / 思源本来就比它好看，所以中文走系统栈。

### 12.8 验证与一条必须声明的验证缺口

`tsc --noEmit` 通过、`eslint src` exit 0、`pnpm build` 15 条路由全绿。

浏览器实测：`/cn/home`、`/cn/work`、`/cn/project`、`/cn/about`、`/cn/frontend`、`/en/about` 六条路由 `scrollWidth === innerWidth`（591px 与桌面宽度各测一遍），控制台无报错（只有 React DevTools 提示与 HMR），无 i18n key 泄漏，无 em dash，`text-gradient` / `glass-panel` 零命中。FrameStrip 实测在画且在自动推进（读数停在 `F11 / 12`）。Work 页 markdown computed `font-size: 14px / line-height: 25.2px`（证明 `.work-markdown.markdown-body` 双类名提权仍然盖得住 github-markdown-css）。About 爆炸图实测 5 层 `paddingLeft` 12/24/36/48/60，轴线与 5 条引线都在。Project 实测 6 张卡编号连续，图标 chunk 正常懒加载。

**缺口：截图和入场动画没能目视验证。** 内置浏览器报 `NATIVE_BROWSER_VIEWPORT_UNAVAILABLE`，探针查出 `document.hidden === true`、`rafRan === false`、`scrollY` 恒为 0、IntersectionObserver 回调从不触发（`intersecting: null`）、framer-motion 的元素卡在 `opacity:0; transform:translateX(-14px)`。也就是说**隐藏状态的浏览器把 rAF / IO / 滚动全挂起了**，所有 `whileInView` 动画在这里永远不会播。能证明的是 `initial` 值被正确应用（元素确实带着预期的初始样式），**不能证明**滚动到视口后它们会淡入。上线前需要在真实浏览器里过一遍五个页面的入场效果。

另：`.docker/deploy.sh` 在本轮开始前就是 modified 状态（用户自己的改动），全程未触碰、未提交。本轮所有改动尚未 commit。

---

## 13. v9 修订（2026-10-08，回应四条走查反馈）

用户原话：

> 1. 星空背景不见了，那个是 threejs 做的。
> 2. 首页 12 帧的方块意义不明。
> 3. 按照之前的约定，动效、丝滑的展示逻辑没了，变成了极简风。不知道是引入的 skill 问题还是什么，现在效果变差了。
> 4. ai 味也挺重的，还有一些措辞的描写，请结合我的工作经历实际效果，不理解的项目不要额外过度描述。

四条里有三条是 v8 自己造成的回归，第 4 条是 v8 一直没查出来的事实错误。逐条记。

### 13.1 星空消失：一个 `background` 写在 `html` 上的代价

**现象**：Three.js 星空整块不见了，控制台零报错。

**根因**是 CSS 的背景传播规则：`body` 的背景只有在 `html` **没有**背景时才会向上传播成画布背景。v8 在 `@layer base` 里给 `html` 写了 `background: rgb(var(--background-rgb))`，于是 `body` 的背景不再传播，转而作为 `body` 自己的盒子背景绘制。而绘制顺序里，**负 z-index 的定位后代画在"其包含块的背景之上、但在生成该包含块的元素自身内容与背景之下"**——`body` 此刻有了自己的不透明背景，就把 `fixed inset-0 -z-10` 的星空整个盖死了。

**修复两头都堵**，避免以后再被同类问题咬：

1. `html` 只留 `scroll-behavior: smooth`，底色只写在 `body` 上，并在 CSS 里留注释说明为什么不能挪。
2. `starBackground` 的容器类名 `-z-10` → `z-0`，**不再依赖负 z-index**。

**实测**：`getComputedStyle(html).backgroundColor === "rgba(0, 0, 0, 0)"`，星空 div class 为 `pointer-events-none fixed inset-0 z-0`、`zIndex "0"`，canvas 1182×1386 在画。

这条已经写进 `docs/design.md` §6.2，和"自定义类必须进 `@layer components`""`overflow-x` 不能用 `hidden`"并列成本站第三条 CSS 地雷。

### 13.2 首页 12 帧方块（FrameStrip）整块删除

用户说"意义不明"，这个判断是对的，而且指向一条更普适的规则。

FrameStrip 的设计意图是把游戏客户端的核心资产组织方式（sprite sheet / texture atlas）做成首页主视觉：立方体旋转周期切 12 帧排 4×3，播放头在格子上走。问题在于**这个隐喻要求读者本来就懂那个领域**。"图集 / 图纸"这套语法能活下来，是因为图框、编号、引线在任何行业都读得懂；"精灵表"读不懂，对招聘方和同行前端它就是一片会动的方块，还占了首屏一半宽度。

已 `rm -rf src/components/frameStrip`，grep 全站零引用。首屏因此从"左右分栏"改成**全宽压在星空上**（`md:min-h-[calc(100svh-58px)]` + `md:justify-center`，58px 是 header 高度，用 `svh` 避免移动端地址栏收缩时跳动）——与其往空掉的右栏塞别的东西，不如把首屏让给星空，让 Three.js 从"背景装饰"变回"首屏的一半内容"。

结论记进了 `docs/design.md` §7.0：**独特不等于晦涩。**

### 13.3 动效全量恢复（第三条是本轮最大的一处自我纠错）

v8 把"打字机轮播""卡片 hover 上浮 + 辉光""鼠标跟随聚光灯""发光阴影""导航 `layoutId` 共享元素下划线""列表逐项 stagger"一并删了，理由是它们属于"九条 AI 默认值"。

**这个理由对其中七条成立，对这两条不成立**：

- 它们只在做坏了的时候才是默认值。做得好，它们就是普通的好交互。
- 更关键的是，站点主人**是做动效出身的**——Frontend 页整页都在放 Twitter 爱心爆炸、按钮流光、方块 loading。对他来说动效不是装饰，是能力证明。一个动效工程师的个人站把动效全删了，等于把简历上最硬的那一行划掉。用户说"效果变差了"，指的就是这个。

v9 的立场写进 `design.md` §0.1：**要区分的是"视觉词汇"和"运动"，不是"独特"和"常见"。** 图纸的骨架（直角、细线、编号、线型即强调、单一冷色相）一寸不让，运动全部还回来。一个会上浮的 `.frame`，上浮的同时外圈虚线仍然由虚变实并染 `signal`——两者叠加，不冲突。

恢复与新增的清单（详表见 `design.md` §7.2）：

| 位置 | 动效 | 实现 |
|---|---|---|
| Home H1 | 标题逐行上推 | `overflow-hidden` 外壳 + `y:"112%"→0`（用 112% 而非 100%，否则降部被切一刀） |
| 每页标题栏 | 引线画出 | `.rule-leader` 的 `scaleX 0→1`，`origin-left` |
| Home 首屏 | 身份打字机轮播 | 新组件 `components/roleRotator` |
| Home / Project 卡 | 鼠标跟随光斑 | 新组件 `components/spotlight` + `.spotlight::after` |
| Header | 共享元素下划线 | framer-motion `layoutId="nav-underline"`，切页时滑过去 |
| Header | 滚动进度条 | `useScroll().scrollYProgress` → `scaleX`，1px `signal` |
| Work 左导航 | 共享元素方标记 | `layoutId="work-nav-marker"`，7px 方块在年份间滑动 |
| Work 章节帧 | 选中态过渡 | `data-active` + `transition-[border-color,background-color] duration-500` |
| 所有可点小帧 | 上浮 + 辉光 | 纯 CSS `.frame:hover`（`translateY(-3px)` + `0 22px 44px -30px rgba(127,168,196,.6)`） |
| 各页列表 | stagger 入场 | `whileInView` + `once:true`，delay = index × 0.07~0.08 |
| Project 卡 | 图标微旋 / 箭头位移 | `group-hover:-rotate-6` / `group-hover:translate-x-0.5` |
| Home 底部 | 滚动提示 | `.scroll-cue`，点线上一枚方块 2.6s 下行 |

配套的两个基础设施改动：

- `:root` 加 `--ease-atlas: cubic-bezier(0.22, 1, 0.36, 1)`，**framer-motion 的 `EASE` 常量和 CSS transition 共用同一条曲线**，改一处全站生效。
- 新增 `.frame-flat`：保留裁切线变化，去掉上浮和辉光。用于 Work 章节帧、技能表、骨架屏、Frontend 轮播帧、About 联系区。规则是**可点的小帧上浮，承载内容的大帧只变线型**——一屏里三四个章节帧全跟着鼠标漂会让人晕。

两个实现细节值得留档（`design.md` §7.2.1）：`<RoleRotator>` 的 `roles` 数组是 render 里用 `t()` 现拼的，引用每次都变，直接进 `useEffect` 依赖会无限重启，做法是 `roles.join("\u0000")` 把依赖降成字符串；另外 `react-hooks/set-state-in-effect` 这条 lint 规则要求 effect 体内不能同步 setState，所以每个分支都必须先算 `delay` 再统一 `setTimeout(step, delay)`，哪怕 delay 是 0。

`prefers-reduced-motion` 全部两头做（CSS 媒体查询兜不住 framer-motion 的 rAF）：星空静态、打字机停在第一个身份且**光标不闪**、滚动提示方块停在 20px 处半透明、计数器直接终值、`layoutId` 传 `undefined`（否则共享元素过渡照跑）、`scrollIntoView` 用 `auto`、`<Spotlight>` 在 `(hover:hover) and (pointer:fine)` 之外**连监听都不注册**。

### 13.4 文案：把 `/works` 当唯一事实源，查出五处事实错误

第四条指令里"不理解的项目不要额外过度描述"是关键——v8 的问题不只是 AI 味措辞，是**写错了事实**。做法是先 `curl` 一次 `/works`，拿它逐句对照 locale 文案。查出的五处：

| v8 写的 | 实际 |
|---|---|
| 《斗破苍穹》是 Cocos2d-x 项目 | **Java / Android** 单机手游 |
| "C++ 渲染和编辑器工具" | 简历里是 UI 系统、玩法逻辑、给策划用的关卡配置脚本工具。**没做渲染，没做编辑器** |
| "Three.js / WebGL — 品牌官网上的图形、动效和数据大屏" | 两处错：简历里没有 Three.js 工作经历（Three.js 只用在本站的星空）；数据大屏是先汇智能 2023 之后的事，不是 Mobile Now |
| 技术栈五层里没有 Vue | **Vue 是近五年的主力栈**，整层漏了 |
| 列了 CocosCreator | 简历里没有 |

连带修掉的还有：About 四条旁注每条都配了一句"这段经历让我明白…"式的感想——**那些话不是他说的，是编的**，v9 全部删掉只留事实；技术栈爆炸图从 5 层扩到 **6 层**（`Java/Android → C++/Cocos2d-x → React/TS → Vue/TS → Three.js/WebGL → Rust/axum`），错开量从 12px 改 10px，每层新增 `stack.N.span` 年份跨度走 i18n；`layout.tsx` 的 meta description 换成分语言的真实一句话（cn："十三年开发经验。从单机手游客户端到品牌官网，再到智能仓储中后台。这个站点的后端是自己用 Rust 写的。"）。

Home 的四个数字全部改成**能从简历里数出来**的：13 年（2011.12–2026.04，扣掉在日本那一年）、15 个商业项目（2+2+4+2+5）、5 种语言（C++ / Java / TypeScript / Lua / Rust）、6 家公司。v8 的"20+ 项目""多行业"是估的，`stats.industries` 因此改名 `stats.companies`。

Work 页副标题删掉了那句解释 UI 怎么操作的话（"左侧导航可跳转"），改成"从单机手游客户端到智能仓储中后台，按时间顺序排。"——页面上明明有导航，不需要用文案再讲一遍。

新规则写进 `design.md` §10.1 第 8 条：**每句关于"做过什么"的话都必须能在 `/works` 正文里指到出处，指不到的宁可整句删掉，也不要合理推测。** 实操办法就是改文案前先 `curl` 一次。

接口文案的边界不变：`/works` 的 markdown 正文、`/sub-webs` 的 `description` / `tags` / `name` 一个字没改。

### 13.5 文件增删

删：`src/components/frameStrip/`（整个目录）。
增：`src/components/roleRotator/index.tsx`、`src/components/spotlight/index.tsx`。
`.gitignore` 补上 `.workbench/`（finesse-brief 的产物目录，和已有的 `.finesse/` 同样不入库）。

### 13.6 验证与仍然存在的验证缺口

`eslint src` exit 0、`tsc --noEmit` exit 0、`pnpm run build` 15 条路由全绿。

浏览器实测：六条路由（`/cn/home`、`/cn/work`、`/cn/project`、`/cn/about`、`/cn/frontend`、`/en/about`）`scrollWidth === innerWidth`，无横向溢出；无 i18n key 泄漏；全站无 em dash；控制台 error / warn 为空；Work 页 markdown computed 仍是 `14px / 25.2px`（证明双类名提权没被 v9 的 transition 改动破坏）；About 爆炸图实测 6 层 `paddingLeft` 10/20/30/40/50/60；Project 卡 computed `transitionProperty: "border-color, background-color, transform, box-shadow"`，证明 `.frame` 的四项过渡真的落到了元素上。

顺带发现接口现在返回 **6** 个子项目（新增了 "Orbit Hop"），六张卡全部正常渲染，编号跨分组连续。

**缺口和 v8 一样，没有变小**：`take_screenshot` 仍报 `NATIVE_BROWSER_VIEWPORT_UNAVAILABLE`，探针查出 `document.hidden === true`。隐藏状态的浏览器把 rAF / IntersectionObserver / 滚动全挂起了，所以 **`whileInView` 的入场动画、共享元素下划线的滑动、滚动计数器、光斑跟随都无法目视验证**。本轮唯一能在隐藏浏览器里验证的动效是打字机——它靠 `setTimeout`，而 `setTimeout` 在 `document.hidden` 下**仍然运行**，实测已推进到第三个身份。

也就是说：v9 恢复了 12 类动效，其中 11 类只能证明"代码路径正确、initial 值已应用、computed 样式符合预期"，**不能证明它们在真实视口里好看**。上线前必须在真实浏览器里过一遍五个页面。

`.docker/deploy.sh` 仍是本轮开始前的 modified 状态（用户自己的改动），全程未触碰。本轮所有改动尚未 commit。

---

## 14. v9.1 修订（2026-10-08，回应五条走查反馈）

用户把分支切到 `develop-v9`，提了五点（原话）：

> 0. 我把项目切到新分支了。develop-v9，庆祝一。
> 1. 我认可你的12帧方块，不过真的过于隐晦，可以用跟简单易懂的帧动画，或者逐帧动画来表现，不过要考虑简单合理易懂，以及支持手机端
> 2. 工作经历这块，原本适配的组件是word cloud，数值是权重，你现在直接展示出来，是错误的。
> 3. footer里SET IN ARCHIVO / AZERET MONO是什么意思？
> 4. 阐述一下你的设计理念，和上一版有什么区别？为什么你觉得这版没有AI味？

第 4 条是提问不是改动，书面回答在 §14.5。

> **本轮两处已被 v9.2 推翻，不要照此实现：**
> §14.2 的 wordcloud2 词云（白色背景突兀，已退回已发布的 `SkillField`）、
> §14.3 的页脚 colophon（整行删除）。见 §15。

### 14.1 逐帧动画回来了，但换了题材也换了形式（第 1 条）

v9 把 `FrameStrip` 连目录一起删了，当时的归因是"一个隐喻需要读者本来就懂那个领域才成立"。用户说"我认可你的 12 帧方块，不过真的过于隐晦"——**说明那个归因只对了一半，东西删得太狠**。

重新诊断后，真正致命的不是"精灵表"这个题材，而是**我把 sprite sheet 的生产形态当成了播放形态**：美术做的精灵表是一张 4×3 的静态图，观众该看到的是其中一个格子在动。FrameStrip 把整张表连同高亮框一起画在首屏上，等于把放映机搬上银幕——观众看到一堆静止小方块加一个在跳的框，得自己脑补"这些连起来是个转动的立方体"。那不是晦涩，是**要求读者替我做一次解码**。

新组件 `src/components/sheetDraw/index.tsx`（`<SheetDraw>`）照这条改：

- **题材换成"一张正在被画出来的工程图纸"**，12 帧依次是：定位十字 → 图框 → 裁切线（虚线）→ 主视图外框 → 中心线（点线）→ 网格线 → 零件表 → 标题栏 → 尺寸线 → 标题栏文字 → 编号 → 主视图四角角标。选它是因为图纸本来就是本站的视觉语法（`design.md` §2），读者不用学第二套语言。
- **一次只显示一个画面**，不显示帧序列本身。帧号写在下面的 `figcaption`（`F07 / 12`），那是读数不是画面。
- **真逐帧，不补间**：几何靠 `LAYERS.slice(0, frame + 1)` 条件挂载硬切出现（挂载时没有前值可插值），只有颜色从 `signal` 落回本色那一段走 340ms 过渡。补间会让它退化成"线条生长动画"，那就丢掉了它和"图集"世界观的唯一关联。
- **SVG 而不是 Canvas**：任何 DPR 下天然锐利（不用自己处理 `devicePixelRatio`）、直接用站点真实字体（不用等 `document.fonts.ready`）、靠 `viewBox` 天然响应式，`vectorEffect="non-scaling-stroke"` 让每条线在任何尺寸下都正好 1 CSS px。
- 节奏 300ms / 帧，画完停 1800ms 循环；**点一下推进一帧**，所以它在手机上是个能玩的东西，不只是背景。
- `prefers-reduced-motion` 下初始帧直接是第 12 帧（一张画完的图纸），定时器不启动。
- 窄屏限宽：`max-w-[320px]` / `sm:max-w-[380px]` / `lg:max-w-none`。不限的话它按 `viewBox` 比例吃到整屏宽——实测 591px 视口下是 **551×398**，比标题区还大。

首屏因此又变回左右两栏（`lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)]`）。v9 清空右栏是因为 FrameStrip 被删了，不是因为分栏本身有问题。

顺带修了一个 lint 隐患：`advance` 在 effect 里用但不在依赖数组里。改成 `useCallback(..., [])` 后加进依赖——**不能直接内联定义**，那样每次 render 都是新引用，effect 每帧重跑，定时器永远重置，动画一帧都不会走。

### 14.2 技能词云换回来（第 2 条）——以及我上一轮错在哪

用户是对的，而且这个错比"展示形式不好看"严重得多。完整经过：

1. 原本用的是 `@isoterik/react-word-cloud`，`width={700} height={200}` 写死、`fill="white"`、`rotate` 走 `Math.random`。
2. v8 我把它换成一张"技能词频表"，理由是"用字号暗示熟练度是在撒谎，所以把数字直接标出来"，页面上写着"统计自下面的正文，数字是出现次数"。
3. **`word-clouds` 返回的 `value` 区间是 120–400，那是 wordcloud2 的权重（字号），不是次数。** 我把 400 标成"TypeScript 出现 400 次"——**用一句更响亮的谎去纠正一个我误判的谎**。而"字号 = 权重"本来就是这份数据唯一诚实的表达方式，词云的形式从头到尾都是对的。

v9.1 把词云换回来（`src/components/wordCloud/index.tsx`，底层 `wordcloud2@1.0.0` 自己封薄壳），同时修掉原组件那三个真毛病：

| 原状 | 现在 |
|---|---|
| `width={700} height={200}` 写死 | `ResizeObserver` + 220ms 防抖重画，字号跨度跟着容器宽走 |
| `fill="white"`（违反全站不用纯白的色板，且把所有词压成同一明度、权重只剩字号一个通道） | 三档墨色 `ink` / `ink-dim` / `ink-faint`，明度阶梯，灰度打印也分得出 |
| `rotate` 走 `Math.random`，每次重画洗牌 | `rotateRatio: 0` + `shuffle: false`，确定性布局（这两个选项一起关才有效，各自都会调 `Math.random`） |

`wordcloud2` 这个包有几个坑，都写进 `src/types/wordcloud2.d.ts` 的注释了：`package.json` 的 `main` 指向一个 jQuery 演示页，**真正的库在 `wordcloud2/src/wordcloud2.js`**，必须深路径导入；该文件在模块顶层就访问 `window`（装 `setImmediate` 垫片），只能在 effect 里 `await import()`；npm 上没有 `@types/wordcloud2`（E404），类型自己声明。

另外三处不能省的：

- **等 `document.fonts.ready`**：库用离屏 canvas + `getImageData` 量字宽，字体没就位会量错，词会被判定"放不下"而丢掉。
- **画完点一次数**：塞不下的词是**静默丢弃**的。技能词被丢掉就是数据消失，所以 `wordcloudstop` 之后数 `span`，少了就整体缩到 0.84 倍重画，最多三次。和 Project 页 `resolveGroup` 那条"宁可分错组，不能让数据凭空消失"是同一个原则。
- **卸载时手动 `dispatchEvent(new Event("wordcloudstart"))`**：库内部靠这个事件中断上一轮异步绘制循环，不发就会往已卸载的容器里塞节点。

颜色走 CSS 不走库的 `color` 选项：传 `color: null` 让库不写行内色，改由 `classes` 回调返回 `wc-word wc-t1|t2|t3`。注意库给 span 写的是 `font` **简写**加 `left/top/transform` 行内样式，所以 CSS 里只有颜色能直接改，要改字重必须 `!important`。

`work.json` 的说明文案跟着改：`技能词频` → `技能权重`，`统计自下面的正文，数字是出现次数` → `字越大权重越高 · 权重由后端维护`。

**这条错误的通用形式已经写进 `design.md` §10.1**：给数据加一句解释不等于核对过这个数据，解释本身也是断言，同样要指到出处。指不到出处的说明比不写更坏——它会让读者和写的人都以为已经核对过了。

### 14.3 Footer 那行字（第 3 条）

`SET IN ARCHIVO / AZERET MONO` 是排版行业的 colophon 惯例，意思就是"本站用 Archivo 和 Azeret Mono 两款字体排印"。用户直接问了"这是什么意思"——那就是失败，不管它在设计圈里多标准。

换成 `字体 ARCHIVO / AZERET MONO` + `版本 1.3.3`，版本号从 `package.json` 的 `version` 字段导入（Footer 是 server component，`resolveJsonModule` 已开），不会写死过期。

规矩写进 `design.md` §8.00：**页面上任何一行字，都要能被一个非设计行业的读者读懂，或者干脆不写。** 这和 §14.1 那条是同一个判据的两个方向——一个是画面不能要求读者先解码，一个是文字不能要求读者先懂行话。

### 14.4 文件增删

增：`src/components/sheetDraw/index.tsx`、`src/components/wordCloud/index.tsx`、`src/types/wordcloud2.d.ts`。
删：Work 页里的 `SkillTable` 局部组件（连同 `useMemo` 导入）。
依赖：`wordcloud2@1.0.0`。
改：`globals.css`（`.sheet-draw` 的颜色过渡、`.word-cloud` / `.wc-word` / `.wc-t1..t3`）、`home/page.tsx`（首屏两栏 + `<SheetDraw>`）、`work/page.tsx`（`<WordCloud>`）、`footer/index.tsx`、`cn|en/home.json`（`hero.plate.label` / `hero.plate.caption`）、`cn|en/work.json`（`skills` / `skillsNote`）。

接口文案的边界不变：`/works` 的 markdown 正文、`/sub-webs` 的 `description` / `tags` / `name` 一个字没改。

### 14.5 设计理念、与上一版的区别、以及"为什么这版没有 AI 味"（第 4 条的书面回答）

**理念一句话**：这个站的视觉语言是 ATLAS——"图集"和"工程图纸"的双关。强调手段不是一个颜色，是**一套线型**：粗实线是可见轮廓，细实线是结构，虚线是隐藏边（人生间章就用它），点线是引线和中心线。唯一的色相 `signal #7fa8c4` 只标选中态，而且**永远和线型变化同时发生**，所以灰度打印和色觉障碍下信息不丢。圆角全站归零，色板纯冷无暖色。

**和 v8 的区别**，按重要性排：

1. **v8 只有克制，v9/v9.1 才有内容。** v8 把动效当成 AI 味砍掉了，砍完剩下的是一页排版规矩的静态图纸——干净，但没有一处能证明"这个人会做动效"。而他恰恰是做过游戏客户端和 Three.js 的人，**动效是他的能力证明，不是装饰**。v9 恢复了 12 类动效，v9.1 又补了两个有内容的：逐帧画出来的图纸、真正的技能词云。
2. **v8 的数据在说谎，v9.1 修完了最后一处。** v8 把 wordcloud2 的权重标成"出现次数"，把"20+ 项目""多行业"这种估的数写成结论，还给四段经历各编了一句"这段经历让我明白…"。v9 按 `/works` 逐句核对改掉了文案那部分，v9.1 改掉了数据那部分。
3. **v8 会把读不懂的东西留在页面上**（精灵表、`SET IN ARCHIVO`），v9.1 的判据是"只看一个画面就能懂 / 一行字不用懂行话就能读"。

**为什么我认为这版没有 AI 味**——不是靠感觉，是拿 v8 时列出的九条品类默认值逐条对照：

| AI 生成的暗色个人站的默认值 | 这个站 |
|---|---|
| 玻璃拟态卡片 | 全站零处。只有 header 有一点功能性 `backdrop-blur` |
| 霓虹强调色 + 辉光 | 唯一色相是低饱和冷青，`signal` 只标选中态。v9 给可点小帧加回的那层辉光是 12% 透明度、且必须和线型变化同时出现 |
| 渐变大标题 | H1 两行都是纯色，第二行只是降到 `ink-dim` |
| 全站 `rounded-2xl` | 圆角归零，连标签都是直角细边框 |
| hover 一律上浮 | 上浮只给"可点的小帧"，承载内容的大帧只变线型（`.frame-flat`） |
| 入场一律 fade + 上移 + 交错 | 入场动效分类做过：标题是遮罩后上推，引线是 `scaleX` 画出，导航下划线是共享元素滑动，图纸是逐帧硬切。stagger 只给"一眼能数完"的组 |
| eyebrow 页头 | 换成了图纸标题栏（`SHEET 0N / 05` + 点线引线 + 年份区间） |
| 滚动计数器 | 保留了，但四个数字全部能从简历里数出来（13 / 15 / 5 / 6），不是"20+" |
| 技能分档字号 | 词云的字号**就是数据本身的含义**（权重），不是我对熟练度的主观分档 |

**但我不想把话说满。** "没有 AI 味"不是一个可以一次达到的状态，判据只有一条：**页面上每一个视觉决定和每一句话，都能指到一个真实的出处**——图纸语法指到工程制图惯例，数字指到简历，权重指到接口，字体名指到 `package.json`。指不到出处的东西就是编的，编的就是 AI 味。这条判据在 v8 到 v9.1 之间被违反了三次（精灵表、次数、colophon），三次都是走查发现的，不是我自己发现的。所以它的实际作用是**下次改任何一处之前先过一遍**，不是用来宣布完工的。

### 14.6 验证

`eslint src` exit 0、`tsc --noEmit` exit 0、`pnpm run build` 15 条路由全绿。

浏览器实测（`localhost:3000`，dev）：

- **词云**：容器 501×260，**65 个词全部落位**，`outOfBounds: 0`，字号跨度 10.0–25.1px（改公式前是 10.0–17.0，跨度被压扁成一段小字，已修），三档计数 `wc-t1: 6 / wc-t2: 20 / wc-t3: 39`，computed 颜色分别是 `rgb(231,236,243)` / `rgb(154,168,186)` / `rgb(123,136,153)`，`wc-t1` 的 `font-weight` 实测 600（证明 `!important` 盖过了库的行内 `font` 简写），容器 `position: relative` + `overflow: hidden`，无控制台报错。
- **图纸**：12 层全部挂载，实测 F08 → F10 → F12 按 300ms 步进推进，所有 `line/rect` 的 computed `strokeWidth` 唯一值为 `1px`（`non-scaling-stroke` 生效），逐层的 stroke 属性与线型分级一一对应（图框 `ink-dim`、裁切线 `signal-dim`、中心线 `ink-faint`、网格 `hairline`、当前帧 `signal`），`aria-label` 与 `figcaption` 帧号都能读到，限宽后实测 320×277。**点击推进也验过了**：连点三次实测 `F01 → F02 → F03 → F04`，一次一帧；`btn.focus()` 后 computed outline 是 `1px solid rgb(127,168,196)`，键盘焦点框在位。（第一次测点击时读到"点了没反应"，是因为 `.click()` 之后没等 React 提交就同步读了 DOM——测量方法的问题，不是代码问题，加 120ms 间隔后正常。）
- **其余四条路由**：`/cn/work`、`/en/work`、`/cn/project`、`/cn/about`、`/cn/frontend` 全部 `scrollWidth === innerWidth`（591px 视口）无横向溢出，无 em dash，无 i18n key 泄漏，控制台无 error / warn。About 爆炸图实测 6 层 `padding-left` 10/20/30/40/50/60；Project 页 6 张卡（`01 Run Game … 06 Game of Life`）编号连续、无重复渲染；Frontend 轮播 3 张 slide。
- **星空**：`getComputedStyle(html).backgroundColor === "rgba(0, 0, 0, 0)"`，星空容器 `position: fixed` / `z-index: 0`，canvas 存在——v9 那个背景传播修复没被这轮改动破坏。
- **页脚**：colophon 实测渲染为 `字体 ARCHIVO / AZERET MONO` + `版本 1.3.3`。

**验证缺口没有变小，而且这轮又抓到一条新的**：`document.hidden === true`，`take_screenshot` 仍报 `NATIVE_BROWSER_VIEWPORT_UNAVAILABLE`。隐藏浏览器挂起 rAF / IntersectionObserver / 滚动，所以 `whileInView` 入场、共享元素滑动、计数器、光斑依旧无法目视验证。

新的一条是：**隐藏浏览器还会冻结 CSS transition**。图纸第一帧（定位十字）的 `stroke` 属性已经是 `var(--color-ink-faint)`，computed 却一直停在 `rgb(127,168,196)`。用一个探针 div 复现确认了这是环境问题不是代码问题——`transition: background 200ms` 改色后 600ms 读 computed 仍是起始值。之所以只有第一帧中招，是因为它是唯一**从不卸载**的层，其余各层每轮循环都会重挂载，重挂载没有前值所以不触发过渡、直接是终值。**推论：在这个浏览器里，任何"过渡后的 computed 值"都不可信，只能验证属性值和终态。**

`setTimeout` 仍然运行，所以定时器驱动的动效（打字机、图纸步进）是可以验证的，这两处本轮都验过了。上线前五个页面仍必须在真实浏览器里走一遍。

`.docker/deploy.sh` 仍是本轮开始前的 modified 状态（用户自己的改动），全程未触碰。本轮所有改动尚未 commit。


---

## 15. v9.2 修订（2026-10-08，回应三条走查反馈）

用户提了三点（原话）：

> 1. footer的版本记录一点必要都没有，正常网站不会记录这个东西。
> 2. 我提到的词库原本是用于词云，但是你加了后，效果不好，白色背景非常突兀，而且不好看，现在已发布的版本就可以了。其次
>    技能权重
>    字越大权重越高 · 权重由后端维护
>    这些文字内容，为什么要放到页面上，这是文档提示吧

三条全是"我上一轮自己制造的问题"。这一轮的净结果是：**删掉一个依赖、删掉一个组件、删掉一段样式、删掉两句页面文案，代码比 v9.1 少**。

### 15.1 页脚那行删掉，不是改写（第 1 条）

v9.1 的"修"是把 `SET IN ARCHIVO / AZERET MONO` 翻译成 `字体 ARCHIVO / AZERET MONO` + `版本 1.3.3`，还专门从 `package.json` 导入版本号避免写死过期。用户的评价是一点必要都没有。

他对，我错，而且错在**判断错了问题的性质**。我问自己"这行字读者能不能读懂"，答案是"改成人话就能读懂"，于是改了。但真正该先问的是**"读者为什么要读它"**——答案是没有任何理由。字体名、版本号、构建号、某个值来自哪个接口，这些是**给自己看的信息**，归属地是 `design.md` 和 git 历史，不是页面。正常网站不在页脚写自己用了什么字体，不是因为怕读者看不懂，是因为**没有人关心**。

所以修法是整块删掉，连同那个 `version` 导入和已经用不上的 `next/link` 导入。页脚现在只剩外部链接（GitHub / 博客园 ×2）和两个备案号——这两类都是**访客真的要用的信息**（找到别处的我 / 法律要求公示）。

`design.md` §8.00 的规矩因此收紧了一档：

- v9.1 版：**页面上任何一行字，都要能被一个非设计行业的读者读懂，或者干脆不写。**
- v9.2 版：**页面上每一行字都要回答"访客为什么要读它"。答不上来就删掉，不是改写。**

前一条只挡"看不懂的"，后一条也挡"看得懂但没人在乎的"。这次栽的是后者。

### 15.2 词云退回已发布的版本（第 2 条前半）

用户说的是事实，不是我审美不合他意。实测证据：`.word-cloud` 容器上挂着行内 `background-color: rgb(255, 255, 255)`——一个纯白方块压在深色页面上。

而我在 v9.1 的文档里写过一句断言：**"传了 `clearCanvas: false` 就不会写背景"**。那句话是我从源码推理出来的，**没有实测**，而它是错的。wordcloud2 的 DOM 模式里 `el.style.backgroundColor = settings.backgroundColor` 是无条件执行的，`clearCanvas` 只管清不清旧内容，管不着背景色，而这个设置的默认值是 `#fff`。

**这是本项目第二次因为"推理代替实测"翻车**（第一次是 v9 那个星空消失的 `html` 背景传播 bug）。已经记进 `feedback-verify-before-asserting`：写了但不生效、以为缺其实早有、**以及以为关掉了其实还开着**，三种都是同一类错。

修法不是去 `!important` 盖它，也不是给容器再套一层 `background: transparent`。修法是**整个方案退回去**：`git show develop:src/app/[lng]/work/page.tsx` 把已发布版本的 `SkillField` 取回来，按当前 ATLAS 的 token 重新套皮（三档字号 + 三档墨色，`skillTier()` 按 `value` 分档），删掉 `wordcloud2` 依赖、`src/components/wordCloud/`、`src/types/wordcloud2.d.ts`、`globals.css` 里的 `.word-cloud` / `.wc-word` / `.wc-t1..t3` 全部样式和两条 hover 规则。

**三轮下来的错误链条，值得完整记着：**

| 轮次 | 我做了什么 | 错在哪 |
|---|---|---|
| v8 | 词云 → "技能词频表" | 把权重当成次数标在页面上，数据说谎 |
| v9.1 | 词频表 → `wordcloud2` 自己封薄壳 | 形式对了，但引入一个 8 条陷阱的第三方库去解决 20 行 JSX 已经解决的事，结果白底方块 |
| v9.2 | 退回已发布的 `SkillField`，按 ATLAS 套皮 | —— |

**教训：修一个"形式问题"之前，先去看已经上线、已经被用户看惯了的那一版长什么样。** v9.1 我从零造了一个组件，而正确答案当时就躺在 `develop` 分支上，用户也早就认可过它。多加一个依赖换来的不是更好的视觉，是：多一层要打架的行内样式、多一种静默丢词的失败模式、多一个要跟着升级的包。

`/word-clouds` 的 `value` 是权重这个事实没有变，所以三档字号仍然是诚实的——**字号 = 权重的分档**，只是不再假装是词云那种连续映射。

### 15.3 "技能权重 / 字越大权重越高 · 权重由后端维护" 从页面删掉（第 2 条后半）

用户问"这些文字内容，为什么要放到页面上，这是文档提示吧"——**是文档提示，一字不差**。

那句是我为了证明自己"数据诚实"写的：v8 我把权重标成次数，被指出来之后，v9.1 我急着在页面上把口径公示出来。但**访客不关心某个字段来自哪个接口、由谁维护**，那是 `design.md` §10.1 该写的东西（那里确实写了）。这和 §15.1 是同一个错误的两个实例：**把给自己看的说明搬到页面上**。

删掉 `skillsNote`（中英两份 locale 都删），标题也从 `技能权重` / `Skill weights` 退回 `技能` / `Skills`——既然不再解释权重口径，标题里就不该出现"权重"这个内部词。

顺带撤掉一条我在 v9 写死、v9.1 又用错地方的规矩。v9 说"60 多行的技能表不做 stagger，stagger 只给一眼能数完的组"。这个判据是错的，`design.md` §7.3 已改：

> **stagger 的判据不是"数量多少"，是"读者要不要逐项读"。** 章节导航那 6 项读者会逐项扫，所以要 stagger；技能词场那 65 个词读者只看整体密度、不会逐词读完，所以**恰恰不该**让第 65 个词比第 1 个晚 1.3 秒出现。v9 那句"60 多行逐项淡入是噪音"结论碰巧对，理由是错的。

`SkillField` 保留了 `whileInView` + 每项 20ms 递进、封顶 0.8s 的入场——那是已发布版本的行为，用户看过并且认可。

### 15.4 文件与依赖增删

删：`src/components/wordCloud/index.tsx`、`src/types/wordcloud2.d.ts`（`src/types/` 现在只剩 `common.d.ts`）。
依赖：`pnpm remove wordcloud2`（v9.1 加的 `wordcloud2@1.0.0` 已不在 `package.json` 里）。
改：`src/app/[lng]/work/page.tsx`（`<WordCloud>` → `<SkillField>`，删掉 `skillsNote` 那一段和 `gap-y-1`）、`src/components/footer/index.tsx`（删 colophon、删 `version` 导入、删多余的 `next/link` 导入）、`src/app/globals.css`（删 `.word-cloud` / `.wc-*`）、`cn|en/work.json`（删 `skillsNote`，`skills` 退回 技能 / Skills）。
不动：`src/components/sheetDraw/index.tsx` 和 v9.1 的首屏两栏——那是本轮唯一被用户认可的改动，一行没改。

接口文案边界不变：`/works` 的 markdown 正文、`/sub-webs` 的 `description` / `tags` / `name`、`/word-clouds` 的 `text` 一个字没改。

### 15.5 验证

`eslint src` exit 0、`tsc --noEmit` exit 0、`pnpm run build` 15 条路由全绿。

浏览器实测（`localhost:3000`，dev，591px 视口）：

- **`/cn/work`**：技能区 65 个词全部渲染，三档计数 `13px/400: 39 / 15px/600: 20 / 18px/700: 6`，排在最前的是 `游戏开发工程师:18px`、`TypeScript:18px`、`JavaScript:18px`、`Vue:18px`（权重降序生效）。标题实测 `技能`，`noteGone: true`。
- **白底扫描**：写了一个全页扫描器（遍历 `document.querySelectorAll('*')`，解析 computed `backgroundColor`，标记 `alpha > 0.5 && r,g,b > 200`），结果 `whiteBackgrounds: []`——**页面上没有任何一块亮于 rgb(200,200,200) 的背景**。用户说的"白色背景非常突兀"客观上已经消失。
- **页脚**：实测文本只剩 `EXT-01 | GitHub | EXT-02 | 博客园 · 前端 | EXT-03 | 博客园 · 游戏 | 湘ICP备2024058715号-1 | 湘公网安备43011202001076`，`colophonGone: true`。
- **`/en/work`**：标题 `Skills`，67 个 span（65 个词 + `PLATE 01` + rule-leader），`noteGone: true`，`leakedKeys: []`。
- **横向溢出**：两页都是 `scrollWidth === innerWidth`，`overflowX: true`（无溢出）。
- **残留**：`wordCloudGone: true`（`.word-cloud` / `.wc-*` 选择器在页面上匹配到 0 个元素）。
- **控制台**：无 error / warn，只有 React DevTools 的 info 和 HMR 日志。

**验证缺口和 §14.6 完全一致，没有变小**：`document.hidden === true`，`take_screenshot` 仍报 `NATIVE_BROWSER_VIEWPORT_UNAVAILABLE`；隐藏浏览器挂起 rAF / IntersectionObserver / 滚动**并且冻结 CSS transition**。所以 `SkillField` 那 65 个词的 `whileInView` 入场动画本轮**依然无法目视验证**——只能确认属性写对了。上线前五个页面仍必须在真实浏览器里走一遍。

`.docker/deploy.sh` 仍是本轮开始前的 modified 状态（用户自己的改动），全程未触碰。**v9.1 和 v9.2 的所有改动尚未 commit。**

---

## 16. v9.3 修订（2026-10-08，首页图纸换题材）

用户走查首页后说：

> 不过对于首页标题右边的动效图，还是不理解你的设计意图。既没有表现出一个游戏开发工程师，也没有表现出一个前端开发工程师

### 16.1 我的设计意图是什么，以及它为什么不够

v9.1 放这张图纸的意图是：**图纸是这个站的视觉语法（`design.md` §2），所以首页放一张正在被逐笔画出来的图纸，让形式本身成为世界观的自证。**

这个意图本身没错，错在**它回答的不是首屏右栏该回答的问题**。首屏最贵的那一格，读者要问的是"这个人是干什么的"，而我用它回答了"这个站有一套统一的视觉语言吗"。图纸是**站点的**语言，不是**他的**身份，我把两件事混成了一件。

所以 §7.0 那条判据（"只看一个画面能不能懂"）虽然通过了——任何人都看得出这是一张工程图纸——但它不够，因为它只保证"看得懂"，不保证"看懂了关于他的什么"。v9.3 补上第二条判据，写进 `design.md` §7.0.1 和 §12：

> **首页的重点动效不光要"看得懂"，还要"看得出这是谁做的"。**

### 16.2 三个方向里选了哪个，为什么

我没有再自己拍一次（v9.1 从零造词云、v9.2 才发现答案在 git 里，已经栽过），把三个方向摆出来让用户选：

| 方向 | 读到的是 | 代价 |
|---|---|---|
| **画一张手游 HUD 图纸**（选中） | 游戏 + 界面，正好压在他两段经历的交点上 | 无，图纸语法完整保留 |
| 画一个角色动作循环（6 个 key pose） | 游戏 + 逐帧动画 | 前端那一面读不到 |
| 不用图纸，直接放 Frontend 页的真实动效作品 | 能力证明本体，不是隐喻 | 丢掉图纸这个世界观锚点，且和 Frontend 页重叠 |

选第一个的理由：**横屏手游 HUD 是所有人都见过的画面，零解码**（血条、摇杆、技能键、暂停键不需要任何前置知识），而且它同时是"游戏"和"界面"——这正好是他 13 年里那条主线（游戏客户端 → 前端 → 中后台）的交点。

### 16.3 改了什么

**形式一寸没动**：SVG `viewBox 360x260`、12 帧、`LAYERS.slice(0, frame+1)` 条件挂载硬切、300ms/帧、F12 停 1800ms 循环、点击推进一帧、`prefers-reduced-motion` 直接是 F12、窄屏限宽 320/380px。**只换了主视图的题材和帧的分配。**

新的 12 帧：

| 帧 | 内容 |
|---|---|
| F01–F03 | 定位十字 → 图框 → 裁切线（虚线）。先让读者认出"这是张图纸" |
| **F04** | **手机机身 + 屏幕 + 摄像头点**（横屏）。**这一帧之后读者就知道画的是什么了** |
| F05 | 中心线（点线，横竖各一条，两端各出界 14px） |
| F06 | HUD 左上：头像框 + 血条 + 蓝条（条内竖线 = 当前值） |
| F07 | HUD 右上：分数框 + 暂停键（两道竖杠，通用图标） |
| F08 | HUD 左下：虚拟摇杆（外圈 r18 + 摇杆帽 r7 + 自己的十字中心线，点线 `1 3`） |
| F09 | HUD 右下：技能键 ×3，**第三个用虚线 `4 3` = 冷却中**（线型即状态，§2 的语法） |
| F10 | 尺寸标注线（屏幕宽 200，两端刻度）+ 标题栏分隔线 |
| F11 | 文字：`GAME HUD` / `SCALE 1:1` / `SHEET 01 / 05` / `2011 / 2026` / `PLATE 01` / `200` |
| F12 | 屏幕四角角标，`signal` 收笔 |

删掉的：v9.1 的"主视图分格"（4×3 网格）和右侧"明细栏"。前者是通用图纸的填充物，后者在换成 HUD 之后没有内容可列——主视图现在占满图框宽度（x 70→290），明细栏那块空间归了图纸本身。

标题栏四个字段也换了。v9.1 写的是 `ATLAS`——那是我给这套视觉语言起的**内部代号**，正好是 §8.00 该删的那一类（"给自己看的信息"）。v9.3 换成 `GAME HUD`，那是这张图纸画的**物件名**，图纸标题栏的本职就是这个，而且它帮读者确认自己看到了什么。四个字段现在都对访客有意义：物件名 / 制图比例 / 站点共 5 页 / 他的从业年份区间。

`globals.css` 的 `.sheet-draw` 过渡选择器补上了 `circle`（新图纸第一次用到圆：摄像头点和摇杆的两个圈），否则它们落笔时不会"墨迹干掉"，会直接跳成本色。

文案改了两处 locale（中英各一）：`hero.plate.label`（aria-label）和 `hero.plate.caption`（图注）都点明了"手机游戏界面"，这样读屏用户和看不到动画的人也知道这张图是什么。

### 16.4 文件增删

无新增、无删除文件、无依赖变动。改：`src/components/sheetDraw/index.tsx`（`LAYERS` 与 `CROP` 全部重写）、`src/app/globals.css`（`.sheet-draw` 加 `circle`）、`cn|en/home.json`（`hero.plate.label` / `hero.plate.caption`）。

`src/app/[lng]/home/page.tsx` 一行没改——组件的 props 接口（`label` / `caption` / `reduce` / `className`）没变。

### 16.5 验证

`eslint src` exit 0、`tsc --noEmit` exit 0、`pnpm run build` 15 条路由全绿。

浏览器实测（`localhost:3000/cn/home`，dev）：

- **F12 完整态的元素构成**：12 个 `rect`、30 条 `line`、3 个 `circle`、6 个 `text`。所有元素的 `getBBox()` 都在 `viewBox 0 0 360 260` 内，`outOfViewBox: []`。
- **几何逐个核对**（属性值，v9.3 比例修正后）：机身 `70,44 220×110`（**2.0:1，真横屏手机的比例**）、屏幕 `80,52 200×94`、摄像头点 `75,99 r2`、头像框 `90,60 16×16`、血条 `112,61 58×7`、蓝条 `112,72 58×4`、分数框 `214,60 42×14`、暂停键 `262,60 12×14`、摇杆 `104,120 r18` + `r7`、技能键 `200/226/252,118 20×20`（第三个 `stroke-dasharray="4 3"`）。**没有元素越过屏幕内框**（右边界 280：暂停键到 274、技能键到 272；下边界 146：摇杆到 138、技能键到 138）。摇杆和技能键**底边对齐在同一条线 y=138**，上排 HUD 顶边对齐在 y=60——屏幕内是两排控件夹着一块空的 play area，和真 HUD 一样。
- **线型**：所有 `line/rect/circle` 的 computed `strokeWidth` 唯一值 `1px`（`non-scaling-stroke` 生效）；虚线三种，实测 computed 分别是 `1px, 4px`（中心线）、`1px, 3px`（摇杆十字）、`5 4` / `4 3`（裁切线 / 冷却中的技能键）——**四种线型分级都在用**（粗实线=可见轮廓、虚线=隐藏边/冷却、点线=中心线、`signal`=当前笔）。
- **文字不出格**：`GAME HUD` 30→100（左格 22→200）、`SHEET 01 / 05` 208→322（右格 200→338）、`SCALE 1:1` 30→103、`2011 / 2026` 208→297、`PLATE 01` 基线 y=36（机身上边 44，不压线）、`200` 基线 y=182、x 172→196（尺寸线 80→280 的中点 180，居中）。
- **点击推进**：连点 6 次实测 `F01 → F02 → F03 → F04 → F05 → F06 → F07`，一次一帧；自动步进实测 `F06 → F07 → … → F12 → F12`（F12 停 1800ms 后回到 F01）。
- **尺寸与溢出**：SVG 实测 320×231（窄屏限宽生效），`scrollWidth <= innerWidth`，无横向溢出。
- **控制台**：无 error / warn，只有 React DevTools 的 info 和 HMR 日志。

**验证缺口和 §15.5 完全一致**：`document.hidden === true`，`take_screenshot` 仍报 `NATIVE_BROWSER_VIEWPORT_UNAVAILABLE`；隐藏浏览器挂起 rAF / IntersectionObserver / 滚动**并且冻结 CSS transition**。所以：

1. ~~这张图纸长什么样，我至今没有真正"看"过一眼。~~ **这条在 §16.6 补上了**——用户问"怎么做你可以看到"之后我搭了一条看见管线，真的看到了 F12，并且靠它发现并修掉了一处比例问题。剩下的部分（动画中间态、真实浏览器里的主观观感）仍要用户在真实浏览器里判定。
2. F04/F08 那几个圆的"墨迹干掉"过渡（`stroke` 340ms）在这个浏览器里量不到中间值，只能确认属性写对了。
3. 测量方法上又踩了一次：第一次量 F12 时脚本等了 8 秒去轮询帧号，超过 `evaluate_script` 的 15 秒上限直接超时；改成"点击推进到目标帧再立刻量"才拿到数据。**动画元素的测量要自己驱动到目标状态，不要靠等。** 隐藏标签页里 `setTimeout` 被节流到 ≥1s，所以"连点 11 次 + 每步 sleep 60ms"这种写法也会顶到 15s 上限——正确写法是**同步连点（React 的函数式 setState 会自己排队）+ 一次短 sleep 等渲染 + 在同一个脚本调用里把 `outerHTML` 取回来**，跨调用取会拿到自动步进之后的别的帧。

### 16.6 看见管线：我怎么"看"到这张图纸的

用户问"怎么做你可以看到？"。内置浏览器截不了图（见上），但**机器上有 Chrome**（`/Applications/Google Chrome.app`），headless 模式可以截。直接截 dev 页面不行，两个坑：

1. 不加 `--no-proxy-server --virtual-time-budget=N` 会拿到一张 49KB 的 "This page couldn't load" 错误页（curl 同一个 URL 是 200）。
2. 加了 virtual time 之后**客户端 JS 根本不 hydrate**——截到的是服务端渲染的初始态：F01 + 空的打字机。`--force-prefers-reduced-motion` 也救不了，原因相同（reduce 分支是客户端 state）。

所以管线是**把水合后的 SVG 搬出来单独截**：

1. 在内置浏览器里用 `evaluate_script` 同步连点到 `F12 / 12`，返回 `document.querySelector('.sheet-draw svg').outerHTML`。
2. 写一个独立静态 HTML：`outerHTML` 原样贴进去，`:root` 里把 `--color-*` 写成实测的字面 hex（`ink #e7ecf3` / `ink-dim #9aa8ba` / `ink-faint #7b8899` / `hairline #1e2a3a` / `signal #7fa8c4` / `signal-dim #3d5468`），`--font-mono` 指到 `@font-face` 从 `file://…/node_modules/@fontsource/azeret-mono/files/azeret-mono-latin-400-normal.woff2` 加载的 Azeret Mono，`body` 背景 `rgb(5,7,11)`，SVG 宽 720px。
3. `Google Chrome --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --window-size=820,600 --force-device-scale-factor=2 --screenshot=out.png file:///tmp/atlas/plate.html`。
4. **用 Read 工具读那张 PNG**——Read 会把图片当多模态输入渲染出来，这是我唯一能"看"的途径。

第一次看到的结果（v9.3 初版几何）：图纸的骨架、线型分级、标题栏、摇杆和技能键都对，**但手机太扁**——机身 220×94 是 2.34:1，真横屏手机约 2:1，于是屏幕内上下各留了一条空带，整张图显得稀疏、不像在用的界面。据此做了比例修正：机身 `220×110`、屏幕 `200×94`、上排 HUD 顶边对齐 y=60、摇杆与技能键底边对齐 y=138、中心线/尺寸线/角标随之重算。修正后再截一张复核：两排控件夹着一块空 play area，读起来就是一个横屏手游界面了。

**这条管线以后每轮都能用**：任何"看起来对不对"的判断，不必再只靠坐标推理。局限也记清楚：它截的是**静态终帧**，不是动画过程；字体只加载了 400 一个字重；独立页面没有星空和页面布局，所以"放进首屏里的整体观感"仍然只有用户能判。

`.docker/deploy.sh` 仍是本轮开始前的 modified 状态（用户自己的改动），全程未触碰。**v9.1 / v9.2 / v9.3 的所有改动尚未 commit。**

## 17. v9.4 修订（2026-10-09，页面文案审计 + 字号字色重调）

用户走查后提了两条：

> 1. 首页上，一张手机游戏界面的图纸 · 12 帧逐笔画完 · 点一下走一帧 这个提示词为什么会存在？这应该也是开发文档的提示词吧，你放到页面上的用意是什么？全网站还有多少地方有这种设计？
> 2. 网站字体在 mac 上看着还好，我在高分辨率的机器上看，整体灰暗，字号又小，需要重新处理一下。

### 17.1 那条图注为什么会存在——这是第三次犯同一个错

没有正当用意。它是**实现说明**：12 帧、点一下走一帧，这两件事都是我怎么写的，不是访客要读的。写的时候我的想法是"图注要交代这张图会动"，但"会动"是眼睛自己看得见的，不需要一行字来告诉；"点一下走一帧"是操作提示，而这个操作有没有都不影响阅读（它自己也会循环播完）。

这是**同一类错误的第三次**，前两次都记在案：

| 轮次 | 页面上那行字 | 用户的判词 |
|---|---|---|
| v9 | footer `SET IN ARCHIVO / AZERET MONO` → `字体 ARCHIVO / AZERET MONO · 版本 1.3.3` | "一点必要都没有，正常网站不会记录这个东西" |
| v9.2 | 技能区 `技能权重 / 字越大权重越高 · 权重由后端维护` | "这些文字内容，为什么要放到页面上，这是文档提示吧" |
| **v9.4** | 图纸图注 `一张手机游戏界面的图纸 · 12 帧逐笔画完 · 点一下走一帧` | "这应该也是开发文档的提示词吧" |

三次的共同结构是：**我先假设某个位置需要一行字，然后去找一行"看起来专业"的字填进去。** 前两轮之后我把规矩写成了 §8.00 那条（"每一行字都要回答访客为什么要读它"），但它仍然只给了一个问题，而这一轮的错法能绕过它——我确实觉得那行字"对访客有用"（交代了这是张图纸）。所以 v9.4 把判据拆成**两个问题**，写进 `design.md` §8.00：

> 1. **要不要先解码？** 读到这行字之前，访客需要知道"帧"是什么、"权重"是什么、"后端"是什么吗？需要 → 换一种说法，用他眼前的东西说。
> 2. **读者为什么要读？** 答不上来 → **整行删掉，不是改写。**

第二问的答案是"删"不是"改"，这点很关键：v9 footer 那次我先改写（`SET IN…` → `字体…版本…`）才被用户否掉，因为**改写是承认这行该存在**。机制信息（几帧、点一下会怎样、排序键是什么）的正确去处是 `aria-label` 和文档——aria-label 是给读屏的，它不需要"好看"，正好可以写清楚。

### 17.2 全站审计：还有几处

按上面两问过了一遍全站所有可见文本（五页 + header + footer + 所有组件）。**要删的只有两处**：

| 位置 | 内容 | 处理 |
|---|---|---|
| 首页图纸图注 | `一张手机游戏界面的图纸 · 12 帧逐笔画完 · 点一下走一帧` | **删**，连同 `SheetDraw` 的 `caption` prop 和 locale 里的 `hero.plate.caption` 一起删干净 |
| 关于页技术栈标题行 | `权重与顺序由后端维护`（`about.stackNote`） | **删**，标题行只剩 `PLATE 01 · 技术栈 · 引线` |

删完之后 figcaption 里留了两样东西，都过了两问：

- **`F07 / 12` 计数器**：这不是说明，是**动画的进度条**。它随播放实时变化，让任何一帧的静止截图都能被读成"正在画"，而且 `07 / 12` 本身是数字，不需要解码。（`12` 是总数，属于机制信息，但它是进度分母，不是单独一行说明。）
- **`hero.plate.label`（aria-label）**：`手机游戏界面图纸的逐帧绘制动画，共 12 帧，点击推进一帧`——机制信息全在这儿，读屏用户拿得到，明眼用户看不见。

**其余保留的，逐条说明为什么留下**：

| 文本 | 为什么留 |
|---|---|
| `SHEET 01 / 05`、`PLATE 01`、`EXT-01`、`F07 / 12`、`2011 / 2026` | ATLAS 的编号系统（`design.md` §2）。它是**图纸这个物件本身的构件**（工程图的标题栏、图号就是这么长的），不是对页面的说明；而且 `01 / 05` 顺带告诉访客"这站有五页，我在第一页" |
| 各页副标题（如首页 `点开就能玩`、项目页的筛选提示） | 说的是**访客能得到什么**，不是我怎么实现的 |
| footer 备案号 / 公网安备 | 法规要求，必须显示 |
| 尺寸标注 `200`、`SCALE 1:1` | 图纸内部的标注，和现实单位无关但属于题材本身；不需要前置知识（谁都见过尺标） |

**结论：这一类错误在全站只剩这两处，删完之后没有第三处。** 但真正的修复不是删干净这一次，是 §8.00 的判据从一问变成两问——下次我再想往页面上放一行字时，"要不要先解码"这一问会直接拦住"帧/权重/后端"这类词。

### 17.3 字号与字色：为什么 mac 上"还好"，换台机器就灰暗

用户的两台机器给出的判断不一样，说明我调的是**某一台机器的观感**，不是**一套能跨屏的值**。原因有两层：

1. **字色整体偏暗一档。** `ink-dim` / `ink-faint` 之前是 `#9aa8ba`（8.34:1）和 `#7b8899`（5.59:1）。这两个数**都远超 WCAG AA（4.5:1）**，所以我一直没觉得有问题——但对比度达标只证明"在这块底色上能分辨"，不证明"在亮度、伽马、色域和 macOS 渲染都不同的屏上读起来不费劲"。尤其 macOS 的文字渲染比 Windows/Linux 更粗更实，同一份灰色在 mac 上看着够、在别处就发虚。
2. **小字档太小。** 全站小字是 10–14px，10px 那一档用在编号和图注上，11px 用在大量 mono 标签上。10px 在 mac 的次像素渲染下勉强能读，换到别的屏就是"眯眼"。

改动：

| 项 | 旧 | 新 | 对比度（对 `void #05070b`） |
|---|---|---|---|
| `--color-ink-dim` | `#9aa8ba` | **`#b3bfce`** | 8.34:1 → **10.81:1** |
| `--color-ink-faint` | `#7b8899` | **`#93a0b1`** | 5.59:1 → **7.59:1** |
| `--color-ink` | `#e7ecf3` | 不动 | 16.98:1 |
| `--color-signal` | `#7fa8c4` | 不动 | 7.97:1 |

`ink` 不动是因为它已经是全站最亮的一档，问题在"次级文字和正文拉不开又都偏暗"，提亮两档次级之后三级层次变成 16.98 / 10.81 / 7.59——**仍然是递减的三级**，没有出现"次级比正文还响"。

字号：**全站 10–14px 一律 +1px**，改完之后的分布（`grep` 实测）是 `11px ×26`、`12px ×20`、`13px ×9`、`14px ×9`、`15px ×14`，**最小档从 10px 变成 11px**。三处顺带放宽行高（`leading-5` → `leading-6`），因为 11–13px 的中文在 20px 行高里挤：首页零件表说明（`home/page.tsx:187`）、Frontend 页作品卡说明（`slick-item.tsx:29`）、关于页时间线条目（`about/page.tsx:156`）。

Work 页正文是 markdown 渲染的，不走 Tailwind 的 `text-[Npx]`，单独在 `src/assets/markdown.scss` 里 +1：正文 14→**15px**、h3 13→**14px**、有序列表编号 11→**12px**、行内代码 12.5→**13.5px**、表头 12→**13px**（h2 20px 不动，那是标题不是阅读字号）。

图纸里的 SVG 文字也 +1（`sheetDraw/index.tsx` 里 `fontSize` 属性，Tailwind 管不到）：`GAME HUD` / `SHEET 01 / 05` 10→**11**，`SCALE 1:1` / `2011 / 2026` / `PLATE 01` / `200` 9→**10**。figcaption 计数器 10→**11px**。

### 17.4 一处副作用：提亮字色把"间章"的边框吵响了

人生间章（`about` 页那一段）整帧用虚线，边框原先是 `ink-faint`。`ink-faint` 从 `#7b8899` 提到 `#93a0b1` 之后，**本该"退下去"的隐藏边反而比正文更亮**。改成 `signal-dim #3d5468`（2.56:1），它和图纸里隐藏边线是同一个色，语义也对得上——工程图里虚线就是隐藏边。这一处是提亮字色必然带来的连带修改，记在这里是因为**改 token 从来不是改一个值，是改一整套相对关系**（`globals.css` 里带注释）。

### 17.5 顺手修掉的两个既有 bug

都不是这一轮改出来的，是验证时撞见的：

**① 首页首屏在 500px 以下横向溢出。** `home/page.tsx:91` 原来写的是 `grid gap-12 lg:grid-cols-[…]`——只写 `grid` 不写模板时，移动端那一列是**隐式 `auto` 列，按 max-content 定宽**，于是自述段落的 `max-w-[58ch]`（≈498px）把整列撑到 498px，视口小于 500px 就溢出。加 `grid-cols-1`（= `minmax(0,1fr)`）把列宽交还容器。`design.md` §8-01 补了这一条并写明"不能省"。

**② i18n 的 SSR 语言竞态（既有 bug，影响所有页面）。** `src/app/i18n/client.js` 里的 i18next 是**模块级单例、全进程共享**，而 `changeLanguage` 是异步生效的；SSR 分支原来写的是"语言不对就 `changeLanguage` 然后照常返回"，所以**切过语言之后的第一个 SSR 请求会按上一种语言渲染**，产出错语言的 HTML 并触发 hydration mismatch。`curl` 交替打 `/en/work` 和 `/cn/work` 各三次，能稳定复现：每次切换后的第一个请求返回的是旧语言（导航里出现 `首页` / `Home` 对不上）。修法是 SSR 走 `i18n.getFixedT(lng, ns, options?.keyPrefix)`——把语言钉死在这一次请求上，不依赖共享状态；客户端分支一行没动。修完再交替 curl，标签全部正确。

第 ② 个 bug 是被"看见管线"逼出来的：headless 截图上直接印着 Next 的 dev overlay（`Hydration failed…` + 一行错语言的导航），我一开始以为是本轮改动造成的，查下去才是既有问题。**这说明截图这条路比 DOM 测量更早发现问题**——DOM 里我根本不会去读导航文字。

### 17.6 看见管线 v2

§16.6 那条管线只能截"搬出来的 SVG"，因为它绕不开两个障碍。这一轮把两个都解决了，**现在可以截整页、带星空、带水合后的真实 DOM**：

1. **WebGL 在 headless 下失败** → 加 `--enable-unsafe-swiftshader --use-angle=swiftshader`（软件渲染），Three.js 星空正常出图。原先的 `--disable-gpu` 会让 renderer context 创建失败并弹出错误 overlay。
2. **`--window-size` + `--force-device-scale-factor` 组合给出的 CSS 视口是假的** → 我用 `--window-size=390 --force-device-scale-factor=2` 截移动端，图里内容明显横向溢出，一度以为 ① 那个 bug 有 470px 宽。写了 `/tmp/atlas/measure.mjs` 用 CDP 实测才发现**截图的实际 CSS 视口约 470px 而不是 390px**。移动端检查必须用 CDP 的 `Emulation.setDeviceMetricsOverride`（`width/height/deviceScaleFactor/mobile:true`），它给的是真 390。

`measure.mjs` 的做法（Node 24 内置 WebSocket，零依赖）：spawn Chrome 带 `--remote-debugging-port=9222` → `/json/list` 拿 ws 地址 → `Page.enable` / `Runtime.enable` / `Emulation.setDeviceMetricsOverride` / `Page.navigate` → 等 6s（星空 + 水合 + 字体）→ `Runtime.evaluate` 返回 `scrollWidth / innerWidth / bodyScrollWidth / grid 列宽 / 段落宽 / 超宽元素清单`，可选 `Page.captureScreenshot`（整页）。**这个脚本值得留着**，以后每轮的"移动端有没有溢出"都用它一次量完。

两个坑记下来：
- **9222 端口被僵尸 Chrome 占着**会报 "chrome devtools not up"，`pkill -f "remote-debugging-port=9222"` 再跑。
- **i18n 竞态**（17.5 ②）会让第一张截图带上错语言 + overlay，所以截图前先 `curl` 一次同语言的 URL 预热。修完之后这个预热不再是必需，但脚本里留着无害。
- **局域网走查（用户在另一台机器上看）要先过 Next 的跨源保护**：dev 服务器的 HMR / `/_next/*` 内部资源默认只认 `localhost`，另一台机器带 `Origin: http://192.168.5.128:3000` 来连 HMR WebSocket 会被 403（页面本体不受影响，只有热更新连不上）。`next.config.mjs` 的 `allowedDevOrigins` 加了局域网 IP 和 Bonjour 名 `mayuandeMacBook-Pro.local`（不随 DHCP 变），改完 dev 服务器自己重启。验证办法：`curl -H "Origin: <来源>" http://localhost:3000/<一个真实 chunk 路径>`，白名单内 200、白名单外 403。

### 17.7 验证

`eslint src` exit 0、`tsc --noEmit` exit 0、`pnpm run build` 15 条路由全绿（改字色前后各跑一次）。

CDP 真 390px 视口实测五个页面（`/cn/home`、`/cn/about`、`/cn/work`、`/cn/frontend`、`/cn/project`）：`scrollWidth` 全部 = 390，`bodyScrollWidth` = 390。Frontend 页的 `wide[]` 里有内容，但都在 slick 轮播的裁剪容器内（轮播本来就是横向溢出裁剪的），不是页面溢出。桌面端整页截图看过 home / about：三级灰阶层次清楚，最小字号 11px 在图上是可读的。

**只有用户能判定的部分**：字色和字号在**他那台高分辨率机器**上够不够。我这边的所有截图都是 mac 上的软件渲染，恰恰是他觉得"还好"的那一侧——所以这一轮的调整是按"跨屏安全值"选的（次级 10.81:1、最小 11px），不是按我看到的观感选的。如果他那边仍偏暗，下一步该动的是 `ink-faint` 再提一档，而不是回到 `ink-dim`。

### 17.8 页脚分格条：首格贴边，其余两格有 padding（用户走查）

> footer 中有三个链接，其中 ext-01 这个组件，和右边两个有 padding 的效果不一致，ext-01 的内容靠左边对齐了，其他都有一定的 padding

CDP 实测确认：EXT-01 的 `padding-left` 是 **0px**，EXT-02 / EXT-03 是 **24px**——同一条分格条里两套内边距。原因是行内写了 `md:first:pl-0`：我当初想让首格文字和页面左栏（以及下面的备案号）对齐，于是把首格的内边距抹掉了。但这条分格条**左边没有竖线**，首格文字贴住的是一个"看不见的边"，而其余两格各自离自己的分隔线 24px——读者看到的是三格里有一格的规则不一样。

全站只有这一处这么写。Home 的数字面板和身份零件表（同样是"竖线分格 + hover 提底色"）用的是另一套做法：**外圈四边闭合的框 + 每格同一个 padding**（`home/page.tsx:197` 的 `border-t border-l` 外壳 + 每格 `px-4 md:px-6`）。页脚是孤例，所以把页脚改成和它们一致：

- 行容器加 `border-x`（和已有的 `border-b` 一起构成闭合外框）；
- 每格 `px-4 md:px-6`，**删掉 `md:first:pl-0`**。

改完 CDP 实测：三格 `padding-left/right` 全部 `24px`，文字离自己左边线都是 24px（桌面）/ 16px（移动），外框左线落在页面左栏上（x=132），下面的备案号仍与外框左线对齐。移动端 390px 下外框 21→369、无横向溢出，三格竖排同 padding。截图复核过桌面与移动两种宽度：现在读起来是一个闭合的明细框，和 Home 数字面板同一种构件。

`design.md` §8-00 的 Footer 条目补了这条规矩：**分格条必须闭合外框 + 每格同 padding，不许给首格写 `first:pl-0`**。

验证：`eslint src` exit 0、`tsc --noEmit` exit 0、`pnpm run build` 15 条路由全绿。截图里左下角那个圆形 "N" 徽章是 Next.js 的 dev indicator，只在开发环境出现，生产构建里没有，不是站点组件。

`.docker/deploy.sh` 仍是本轮开始前的 modified 状态（用户自己的改动），全程未触碰。**v9.1 / v9.2 / v9.3 / v9.4 的所有改动尚未 commit。**

---

## 18. v9.5 修订（2026-11-12，阶段一优化）

本轮基于 `develop-v9` 新建 `optimize/atlas-v10`，只处理两项低风险优化：

1. **星空近景降强度**：近景粒子从 140 降到 100，尺寸从 1.5 降到 1.2，白色粒子占比从 1/2 降到 1/4，整层透明度从 0.9 降到 0.7。远景和中景保留，星空仍然是全站背景，但不再抢首页正文和图纸的注意力。
2. **重复文案精简**：About 自述不再重复介绍 Rust 后端和工作经历数据来源，该信息保留在 About 的事实条目中；首页、项目页的空态和错误态文案保持一致，因为它们对应同一个 `/sub-webs` 数据源。

本轮不改页面结构、不改项目链接、不增加图片，不改变 ATLAS 的视觉语言。

---

## 19. Frontend 页重定位（2026-11-12，阶段二优化）

将 Frontend 页从轮播改为三个同时可见的交互实验板，页面定位为可操作的小型 demo 集合，而非完整技术案例：

- `EXP 01 · CLICK`：点击反馈（Twitter 点赞动画）
- `EXP 02 · HOVER`：鼠标跟随（光效按钮）
- `EXP 03 · LOOP`：循环节奏（方块加载动画）
- 桌面端三列，移动端单列；保留现有 demo 实现与 ATLAS 帧样式。
- 新增简短的双语操作提示；删除“实现方式列在下面”等不准确说明，不再把原理列表作为展示重点。
- 移除 `react-slick` 的页面依赖和 SlickItem 组件引用，同时删除 Frontend 页已无引用的 SlickItem 组件。

---

## 20. 页面元信息与实验对比度（2026-11-12，阶段三优化）

- 为经历、项目、特效、关于四个页面增加独立的中英文标题 metadata，浏览器标签与页面内容保持一致；首页继续使用站点级标题。
- 修正光效按钮的无效文字颜色值（补全 `#`），并将按钮底色与光效色调整到 ATLAS 的冷色 signal 阶梯，保证深色背景下仍可辨识。

---

## 21. 首页 HUD 运行态（2026-11-12，阶段四优化）

首页 SheetDraw 保留原有的 12 层逐步绘制与点击推进逻辑，在完整图纸绘制后增加低频运行态：

- 屏幕内部增加一条从上到下循环的扫描线，让运行态在第一眼就可感知；
- 虚拟摇杆外圈做轻微脉冲，摇杆指示点在四个位置之间移动，读成实际操作输入；
- 血条宽度在运行态内分档变化，技能键轮流高亮，右上状态点低频闪烁；
- 完成态标记为 `LIVE`；
- `prefers-reduced-motion` 下不播放脉冲和闪烁，保持静态完整图纸。

这次没有增加粒子、镜头抖动或大幅几何变形，避免首页从工程图纸滑向装饰性动效。

---

## 22. Work 页经历倒序（2026-11-28）

Work 页工作经历从正序（过去 → 现在）改为倒序（最新在最上面）：

- 后端 `/works` 的 SQL 无 ORDER BY，按 id 升序返回；前端原先照接口顺序渲染。现在 `page.tsx` 用 `useMemo` 按 `year` 起始年显式倒序排（`orderedWorks`），不依赖接口返回顺序；后端不动，仅前端发布即生效。
- 左侧年份导航、章节卡、`CH 0N` 编号、IntersectionObserver 高亮全部改用同一份排序后的列表，顺序与联动保持一致。"人生间章"（2016-2017）随时间线落在 2017-2021 与 2014-2015 之间。
- 副标题文案同步：cn「按时间顺序排」→「按时间倒序排」；en "in chronological order" → "in reverse chronological order"。

验证：`tsc --noEmit` exit 0、改动文件 `eslint` exit 0、`pnpm build` 15 条路由全绿；用线上接口真实数据模拟排序，结果为 2023-2026 → 2021-2023 → 2017-2021 → 2016-2017 → 2014-2015 → 2012-2014。

---

## 23. Work 页打印样式（2026-11-28）

新增 `src/assets/print.scss`，整份文件只在 `@media print` 内生效，屏幕显示零改动。Work 页现在可以直接打印 / 存 PDF 当简历用：

- **浅色翻面**：打印态下把 `@theme` 全套 token 翻成白纸深墨（signal 落深冷蓝 `#33566b`），线型语法原样保留——实线帧、虚线间章、点线引线在纸面上仍然成立，这正是"选中态灰度下可读"那条规矩的延伸。
- **三个打印陷阱的处理**：① framer-motion 的 whileInView 元素没滚动到仍是 opacity:0，打印强制落终态（transform 重置只限 `.work-page`，避免拆掉 SVG 表现属性）；② 方点列表记号原为 background 绘制，浏览器默认不打背景，改用 2px border 画实心方点；③ `markdown.scss` 的 `--fgColor-default: white !important` 用 `body .markdown-body` 提权翻回深色，不依赖打包顺序。
- **屏幕构件不上纸**：header / footer / nav / 星空（新增 `star-field` 类名锚点）/ 噪点层 / 聚光灯 / antd 浮层全部隐藏。
- **版面**：A4、@page 14mm/12mm；章节允许跨页但标题块 `break-after: avoid` 咬住正文，h2/h3 不孤行，li 不拆行；正文 13px/1.7，技能帧 `break-inside: avoid`。
- 组件侧只加了锚点类名（`work-page` / `work-skills` / `work-chapters` / `work-chapter` / `star-field`），无屏幕样式变化。

验证：`pnpm build` 15 条路由全绿、eslint exit 0；无头 Chrome 实际打印 `/cn/work` 与 `/en/work` 各 5 页 PDF——文本层确认 CH01=2023-2026 倒序齐全、导航/页脚/备案无泄漏、每个年份仅出现一次；像素统计打印页 73% 白底，屏幕截图 99.6% 暗色未变。预览产物在 `.workbench/work-print-preview*.pdf`（本机目录，不进版本库）。

另：nginx 优化在 server 仓库（`/Users/mayuan/workroom/server/nginx/`）同步修改——HTTP/2、server_tokens off、proxy_hide_header X-Powered-By、gzip、TLSv1.1/3DES/RSA 密钥交换移除、ssl_session_cache、HSTS always；HTTP→HTTPS 301 以注释形式备好未启用。需同步到服务器后 `nginx -t && nginx -s reload` 生效。
