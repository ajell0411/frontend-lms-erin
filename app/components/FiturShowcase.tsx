"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Reveal from "./Reveal";
import WaveBackground, { paint } from "./WaveBackground";
import s from "./fituralur.module.css";

export type Fitur = { icon: string; title: string; desc: string };

type Props = { items: Fitur[]; title?: string; accent?: string; lead?: string };

export default function FiturShowcase({
  items,
  title = "Semua kebutuhan kelas",
  accent = "dalam satu platform",
  lead = "Arahkan kursor atau klik salah satu fitur untuk melihat gambaran singkatnya.",
}: Props) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  // Berganti otomatis tiap 4 detik, berhenti saat kursor di daftar fitur
  useEffect(() => {
    if (paused || items.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setActive((a) => (a + 1) % items.length), 4000);
    return () => window.clearInterval(t);
  }, [paused, items.length]);

  const it = items[active];
  if (!it) return null;

  return (
    <section id="fitur" className={s.section} aria-labelledby="fitur-title">
      <WaveBackground />
      <div className={`${s.inner} ${s.fiturGrid}`}>
        <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
          <Reveal direction="down"><p className={s.eyebrow}>Fitur utama</p></Reveal>
          <Reveal direction="up" delay={100}>
            <h2 id="fitur-title" className={s.title}>{title}<em>{accent}</em></h2>
          </Reveal>
          <Reveal direction="up" delay={180}><p className={s.lead}>{lead}</p></Reveal>

          <ul className={s.list}>
            {items.map((f, i) => (
              <li key={f.title}>
                <Reveal direction="left" delay={240 + i * 110}>
                  <button
                    type="button"
                    className={s.row}
                    data-on={i === active}
                    aria-pressed={i === active}
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                    style={paint(i)}
                  >
                    <span className={s.tile} aria-hidden="true">{f.icon}</span>
                    <span className={s.rowText}><b>{f.title}</b><small>{f.desc}</small></span>
                  </button>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>

        <Reveal direction="right" delay={200}>
          <div className={s.stage} aria-hidden="true">
            <span className={s.blob} />
            <div className={s.app}>
              <div className={s.appTop}>E-CLASS<span><i /><i /><i /></span></div>
              <div key={active} className={s.appBody} style={paint(active)}>
                <span className={`${s.tile} ${s.bigTile}`}>{it.icon}</span>
                <h4>{it.title}</h4>
                <p>{it.desc}</p>
                {[86, 64, 42].map((w, r) => (
                  <span key={r} className={s.bar}><i style={{ "--w": `${w}%` } as CSSProperties} /></span>
                ))}
              </div>
              <div className={s.pager}>{items.map((f, i) => <i key={f.title} data-on={i === active} />)}</div>
            </div>
            <span className={`${s.chip} ${s.chipA}`}>{"\u2728"} {items.length} fitur utama</span>
            <span key={`b${active}`} className={`${s.chip} ${s.chipB}`}>{it.icon} {it.title}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}