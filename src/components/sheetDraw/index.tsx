"use client";

import { useCallback, useEffect, useState } from "react";

const FRAME_COUNT = 12;
const STEP_MS = 300;
const HOLD_MS = 1800;

/* 图纸上的线型分级：可见轮廓最亮，结构线次之，标注最暗。
   当前正在画的那一笔一律染 signal，画完就落回本色——观众只需要看一个格子在动。 */
const C = {
  outline: "var(--color-ink-dim)",
  structure: "var(--color-hairline)",
  annotation: "var(--color-ink-faint)",
  hidden: "var(--color-signal-dim)",
  pen: "var(--color-signal)",
};

const pen = (active: boolean, base: string) => (active ? C.pen : base);

const STROKE = {
  strokeWidth: 1,
  vectorEffect: "non-scaling-stroke" as const,
  fill: "none",
};

const CORNERS: [number, number][] = [
  [14, 10],
  [346, 10],
  [14, 250],
  [346, 250],
];

/* 屏幕四角的 L 形角标，收笔用的 */
const CROP: [number, number, number, number][] = [
  [80, 52, 1, 1],
  [280, 52, -1, 1],
  [80, 146, 1, -1],
  [280, 146, -1, -1],
];

const LAYERS: ((active: boolean) => React.ReactNode)[] = [
  /* F01 定位十字 */
  (a) => (
    <g {...STROKE} stroke={pen(a, C.annotation)}>
      {CORNERS.map(([x, y]) => (
        <g key={`${x}:${y}`}>
          <line x1={x - 6} y1={y} x2={x + 6} y2={y} />
          <line x1={x} y1={y - 6} x2={x} y2={y + 6} />
        </g>
      ))}
    </g>
  ),

  /* F02 图框（可见轮廓，粗实线） */
  (a) => (
    <rect
      x={22}
      y={18}
      width={316}
      height={224}
      {...STROKE}
      stroke={pen(a, C.outline)}
    />
  ),

  /* F03 裁切线（框外 8px 那圈虚线） */
  (a) => (
    <rect
      x={14}
      y={10}
      width={332}
      height={240}
      {...STROKE}
      stroke={pen(a, C.hidden)}
      strokeDasharray="5 4"
    />
  ),

  /* F04 手机机身 + 屏幕 + 摄像头（横屏，这一帧之后读者就知道画的是什么了） */
  (a) => (
    <g {...STROKE} stroke={pen(a, C.outline)}>
      <rect x={70} y={44} width={220} height={110} />
      <rect x={80} y={52} width={200} height={94} />
      <circle cx={75} cy={99} r={2} />
    </g>
  ),

  /* F05 中心线（点线） */
  (a) => (
    <g {...STROKE} stroke={pen(a, C.annotation)} strokeDasharray="1 4">
      <line x1={56} y1={99} x2={304} y2={99} />
      <line x1={180} y1={32} x2={180} y2={166} />
    </g>
  ),

  /* F06 HUD 左上：头像框 + 血条 + 蓝条（竖线是当前值） */
  (a) => (
    <g {...STROKE} stroke={pen(a, C.outline)}>
      <rect x={90} y={60} width={16} height={16} />
      <rect x={112} y={61} width={58} height={7} />
      <line x1={154} y1={61} x2={154} y2={68} />
      <rect x={112} y={72} width={58} height={4} />
      <line x1={140} y1={72} x2={140} y2={76} />
    </g>
  ),

  /* F07 HUD 右上：分数框 + 暂停键 */
  (a) => (
    <g {...STROKE} stroke={pen(a, C.outline)}>
      <rect x={214} y={60} width={42} height={14} />
      <rect x={262} y={60} width={12} height={14} />
      <line x1={266} y1={64} x2={266} y2={70} />
      <line x1={270} y1={64} x2={270} y2={70} />
    </g>
  ),

  /* F08 HUD 左下：虚拟摇杆（外圈 + 摇杆帽 + 自己的十字中心线） */
  (a) => (
    <g {...STROKE} stroke={pen(a, C.outline)}>
      <circle cx={104} cy={120} r={18} />
      <circle cx={104} cy={120} r={7} />
      <g stroke={pen(a, C.annotation)} strokeDasharray="1 3">
        <line x1={86} y1={120} x2={122} y2={120} />
        <line x1={104} y1={102} x2={104} y2={138} />
      </g>
    </g>
  ),

  /* F09 HUD 右下：技能键 ×3，第三个虚线 = 冷却中 */
  (a) => (
    <g {...STROKE} stroke={pen(a, C.outline)}>
      <rect x={200} y={118} width={20} height={20} />
      <rect x={226} y={118} width={20} height={20} />
      <rect x={252} y={118} width={20} height={20} strokeDasharray="4 3" />
    </g>
  ),

  /* F10 尺寸标注线（屏幕宽）+ 标题栏分隔线 */
  (a) => (
    <g {...STROKE} stroke={pen(a, C.hidden)}>
      <line x1={80} y1={166} x2={280} y2={166} />
      <line x1={80} y1={161} x2={80} y2={171} />
      <line x1={280} y1={161} x2={280} y2={171} />
      <g stroke={pen(a, C.structure)}>
        <line x1={22} y1={200} x2={338} y2={200} />
        <line x1={200} y1={200} x2={200} y2={242} />
        <line x1={22} y1={221} x2={200} y2={221} />
      </g>
    </g>
  ),

  /* F11 标题栏文字 + 编号 */
  (a) => (
    <g
      fill={pen(a, C.annotation)}
      fontFamily="var(--font-mono)"
      letterSpacing="0.14em"
    >
      <text x={30} y={215} fontSize={11}>
        GAME HUD
      </text>
      <text x={30} y={236} fontSize={10}>
        SCALE 1:1
      </text>
      <text x={208} y={215} fontSize={11}>
        SHEET 01 / 05
      </text>
      <text x={208} y={236} fontSize={10}>
        2011 / 2026
      </text>
      <text x={70} y={36} fontSize={10}>
        PLATE 01
      </text>
      <text x={172} y={182} fontSize={10}>
        200
      </text>
    </g>
  ),

  /* F12 屏幕四角角标，收笔 */
  (a) => (
    <g {...STROKE} stroke={pen(a, C.pen)}>
      {CROP.map(([x, y, dx, dy]) => (
        <g key={`${x}:${y}`}>
          <line x1={x} y1={y} x2={x + 10 * dx} y2={y} />
          <line x1={x} y1={y} x2={x} y2={y + 10 * dy} />
        </g>
      ))}
    </g>
  ),
];

const SheetDraw = ({
  label,
  reduce,
  className = "",
}: {
  label: string;
  reduce: boolean;
  className?: string;
}) => {
  const [frame, setFrame] = useState(reduce ? FRAME_COUNT - 1 : 0);
  const [runtimeTick, setRuntimeTick] = useState(0);
  const advance = useCallback(
    () => setFrame((prev) => (prev + 1) % FRAME_COUNT),
    []
  );

  /* setState 一律在定时器回调里，effect 体内不同步调用（react-hooks/set-state-in-effect） */
  useEffect(() => {
    if (reduce || frame !== FRAME_COUNT - 1) return;
    const timer = window.setInterval(
      () => setRuntimeTick((prev) => (prev + 1) % 4),
      900
    );
    return () => window.clearInterval(timer);
  }, [frame, reduce]);

  useEffect(() => {
    if (reduce) return;
    const timer = window.setTimeout(
      advance,
      frame === FRAME_COUNT - 1 ? HOLD_MS : STEP_MS
    );
    return () => window.clearTimeout(timer);
  }, [frame, reduce, advance]);

  const runtimePhase = runtimeTick % 4;

  return (
    <figure className={className}>
      <button
        type="button"
        aria-label={label}
        onClick={advance}
        className="sheet-draw block w-full cursor-pointer"
      >
        <svg
          aria-hidden
          viewBox="0 0 360 260"
          className="h-auto w-full"
          focusable="false"
        >
          {LAYERS.slice(0, frame + 1).map((layer, index) => (
            <g key={index}>{layer(index === frame)}</g>
          ))}
          {frame === FRAME_COUNT - 1 && !reduce && (
            <g
              aria-hidden
              fill="none"
              stroke="var(--color-signal)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            >
              <line
                x1="80"
                y1="52"
                x2="280"
                y2="52"
                className="sheet-draw-live-scan"
              />
              <rect
                x="112"
                y="61"
                width={runtimePhase === 3 ? 38 : runtimePhase === 2 ? 48 : 58}
                height="7"
                className="sheet-draw-live-meter"
              />
              <circle
                cx="104"
                cy="120"
                r="22"
                className="sheet-draw-live-pulse"
              />
              <circle
                cx={runtimePhase % 2 === 0 ? 104 : 109}
                cy={runtimePhase === 3 ? 116 : 120}
                r="3"
                className="sheet-draw-live-stick"
              />
              <circle
                cx="266"
                cy="67"
                r="2"
                fill="var(--color-signal)"
                stroke="none"
                className="sheet-draw-live-blink"
              />
              <g className={`sheet-draw-live-skills phase-${runtimePhase}`}>
                <rect x="200" y="118" width="20" height="20" />
                <rect x="226" y="118" width="20" height="20" />
                <rect x="252" y="118" width="20" height="20" />
              </g>
            </g>
          )}
        </svg>
      </button>

      <figcaption className="mt-4 flex items-baseline gap-3 border-t border-hairline-soft pt-3">
        <span className="font-mono text-[11px] tracking-[0.2em] text-signal">
          F{String(frame + 1).padStart(2, "0")} / {FRAME_COUNT}
        </span>
        <span aria-hidden className="rule-leader flex-1 self-center" />
        {frame === FRAME_COUNT - 1 && !reduce && (
          <span className="font-mono text-[10px] tracking-[0.18em] text-ink-faint">
            LIVE
          </span>
        )}
      </figcaption>
    </figure>
  );
};

export default SheetDraw;
