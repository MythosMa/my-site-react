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
