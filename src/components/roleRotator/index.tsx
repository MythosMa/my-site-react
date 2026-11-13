"use client";

import { useEffect, useMemo, useState } from "react";

const TYPE_MS = 78;
const DELETE_MS = 34;
const HOLD_MS = 1800;
const GAP_MS = 260;

/**
 * 身份打字机：逐字打出一个身份，停一下，逐字删掉，换下一个。
 * 光标是方块不是竖线，跟全站直角语法一致。
 * reduce 时不打字，直接显示第一个身份。
 */
const RoleRotator = ({
  roles,
  reduce,
}: {
  roles: string[];
  reduce: boolean;
}) => {
  /* roles 每次渲染都是新数组，直接进依赖会让 effect 空转；
     用 join 出的字符串做 key，再 memo 出稳定的数组引用 */
  const key = roles.join("\u0000");
  const words = useMemo(() => key.split("\u0000"), [key]);

  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (reduce) return;
    const word = words[index] ?? "";
    let delay: number;
    let step: () => void;

    if (!deleting && count < word.length) {
      delay = TYPE_MS;
      step = () => setCount(count + 1);
    } else if (!deleting) {
      delay = HOLD_MS;
      step = () => setDeleting(true);
    } else if (count > 0) {
      delay = DELETE_MS;
      step = () => setCount(count - 1);
    } else {
      delay = GAP_MS;
      step = () => {
        setDeleting(false);
        setIndex((i) => (i + 1) % words.length);
      };
    }

    const timer = setTimeout(step, delay);
    return () => clearTimeout(timer);
  }, [count, deleting, index, reduce, words]);

  const text = reduce ? (words[0] ?? "") : (words[index] ?? "").slice(0, count);

  return (
    <span className="text-ink">
      {text}
      <span aria-hidden className="caret ml-1.5 translate-y-[2px]" />
    </span>
  );
};

export default RoleRotator;
