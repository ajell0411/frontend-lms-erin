"use client";

import type { CSSProperties } from "react";
import Reveal from "./Reveal";
import WaveBackground, { paint, useInView } from "./WaveBackground";
import s from "./fituralur.module.css";

export type Alur = { step: number; title: string; desc: string };

const icons = ["\u{1F510}", "\u{1F3EB}", "\u{1F4D6}", "\u{1F4DD}", "\u{1F4CA}"];

type Props = { items: Alur[]; title?: string; lead?: string };

export default function AlurShowcase({
  items,
  title = "Mulai belajar dalam",
  lead = "Ikuti langkah berikut untuk memulai kegiatan belajar di E-CLASS.",
}: Props) {
  const [ref, seen] = useInView<HTMLOListElement>(0.05);
  return (
    <section id="alur" className={`${s.section} ${s.alurSection}`} aria-labelledby="alur-title">
      <WaveBackground from="right" />
      <div className={s.inner}>
        <div className={s.alurHead}>
          <Reveal direction="down"><p className={s.eyebrow}>Cara kerja</p></Reveal>
          <Reveal direction="up" delay={100}>
            <h2 id="alur-title" className={s.title}>{title}<em>{items.length} langkah mudah</em></h2>
          </Reveal>
          <Reveal direction="up" delay={180}><p className={s.lead}>{lead}</p></Reveal>
        </div>

        <ol ref={ref} data-in={seen} className={s.steps}>
          {items.map((a, i) => {
            const flip = i % 2 === 1;
            const pct = Math.round(((i + 1) / items.length) * 100);
            return (
              <li key={a.step} className={s.stepRow} style={paint(i)}>
                <Reveal direction={flip ? "right" : "left"} className={s.stepText}>
                  <div>
                    <span className={s.stepNum}>{String(a.step).padStart(2, "0")}</span>
                    <h3>{a.title}</h3>
                    <p>{a.desc}</p>
                  </div>
                </Reveal>

                <Reveal direction={flip ? "left" : "right"} delay={150}>
                  <div className={s.stepVis} aria-hidden="true">
                    <span className={s.slab} />
                    <div className={s.stepCard}>
                      <header>
                        <span className={s.tile}>{icons[i % icons.length]}</span>
                        <span><b>{a.title}</b><small>Langkah {i + 1} dari {items.length}</small></span>
                      </header>
                      <span className={s.bar}><i style={{ "--w": `${pct}%` } as CSSProperties} /></span>
                    </div>
                    <span className={s.badge}>{pct}%</span>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}