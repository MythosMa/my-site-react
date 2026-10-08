"use client";

import { useEffect, useRef } from "react";

/**
 * 鼠标跟随聚光灯：把指针位置写进 --mx / --my，
 * 由 globals.css 里 .spotlight::after 的 radial-gradient 消费。
 * 触屏设备不挂监听（没有 hover 这回事）。
 */
const Spotlight = ({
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
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const onMove = (e: MouseEvent) => {
      const rect = node.getBoundingClientRect();
      node.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      node.style.setProperty("--my", `${e.clientY - rect.top}px`);
    };
    node.addEventListener("mousemove", onMove);
    return () => node.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div ref={ref} className={`spotlight ${className}`.trim()}>
      {children}
    </div>
  );
};

export default Spotlight;
