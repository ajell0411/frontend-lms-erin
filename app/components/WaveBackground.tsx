"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import s from "./fituralur.module.css";

export const palette = ["var(--fx-pink)", "var(--fx-lilac)", "var(--fx-sky)", "var(--fx-mint)", "var(--fx-sun)"];
export const paint = (i: number) => ({ "--c": palette[i % palette.length] } as CSSProperties);

// Menandai kapan elemen pertama kali masuk layar (sekali saja)
export function useInView<T extends HTMLElement>(threshold = 0.12) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect(); }
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

const shapes = [
  { k: "circle", t: 14, l: 5, z: 12, c: 4 },
  { k: "quarter", t: 22, l: 92, z: 26, c: 1 },
  { k: "tri", t: 48, l: 3, z: 16, c: 3 },
  { k: "ring", t: 70, l: 95, z: 22, c: 2 },
  { k: "square", t: 84, l: 12, z: 10, c: 0 },
  { k: "circle", t: 36, l: 50, z: 8, c: 2 },
  { k: "quarter", t: 88, l: 62, z: 18, c: 3 },
  { k: "tri", t: 60, l: 80, z: 14, c: 4 },
];

type Props = { from?: "left" | "right" };

export default function WaveBackground({ from = "left" }: Props) {
  const [ref, seen] = useInView<HTMLDivElement>(0.1);
  const dir = from === "left" ? -1 : 1;
  return (
    <div ref={ref} data-in={seen} className={s.bg} aria-hidden="true">
      <span className={`${s.sweep} ${from === "right" ? s.sweepR : ""}`} />
      <span className={`${s.wave} ${s.waveTop} ${s.slow}`} />
      <span className={`${s.wave} ${s.waveTop}`} />
      {shapes.map((sh, i) => (
        <i
          key={i}
          className={`${s.shape} ${s[sh.k]}`}
          style={{
            ...paint(sh.c),
            top: `${sh.t}%`,
            left: `${sh.l}%`,
            width: sh.z,
            height: sh.z,
            "--i": i,
            "--sx": `${dir * (200 + i * 45)}px`,
            "--sy": `${i % 2 ? 110 : -110}px`,
          } as CSSProperties}
        />
      ))}
      <span className={`${s.wave} ${s.waveBottom} ${s.slow}`} />
      <span className={`${s.wave} ${s.waveBottom}`} />
    </div>
  );
}