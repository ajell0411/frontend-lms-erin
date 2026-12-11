"use client";

import { useState, type CSSProperties, type KeyboardEvent } from "react";
import s from "./showcase.module.css";
import type { Kegiatan } from "./JourneyShowcase";

const tags = ["Bahan belajar", "Kumpulkan online", "Asesmen kelas", "Pantau progres"];
const widths = [88, 62, 40];

export default function ActivityShowcase({ items }: { items: Kegiatan[] }) {
  const [active, setActive] = useState(0);
  const go = (i: number) => setActive((i + items.length) % items.length);
  const onKey = (i: number) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      go(i);
    }
  };

  return (
    <section className={s.acts} aria-labelledby="carousel-title">
      <div className={s.inner}>
        <div className={s.actsHead}>
          <div>
            <p className={s.eyebrow}>Jelajahi E-CLASS</p>
            <h2 id="carousel-title" className={s.title}>Aktivitas Belajar <em>Lebih Terarah</em></h2>
          </div>
          <div className={s.ctrl}>
            <button type="button" aria-label="Aktivitas sebelumnya" onClick={() => go(active - 1)}>{"\u2190"}</button>
            <button type="button" aria-label="Aktivitas berikutnya" onClick={() => go(active + 1)}>{"\u2192"}</button>
          </div>
        </div>

        <div className={s.acc}>
          {items.map((it, i) => {
            const on = i === active;
            return (
              <div
                key={it.title}
                className={s.item}
                data-active={on}
                role="button"
                tabIndex={0}
                aria-expanded={on}
                aria-label={`${it.title}, langkah ${i + 1}`}
                onClick={() => go(i)}
                onKeyDown={onKey(i)}
              >
                <div className={s.mini} aria-hidden="true">
                  <span className={s.miniIcon}>{it.icon}</span>
                  <b>{it.title}</b>
                  <span className={s.miniNum}>0{i + 1}</span>
                </div>

                <div className={s.full}>
                  <div className={s.fullCopy}>
                    <span className={s.meta}>{it.meta}</span>
                    <h3>{it.title}</h3>
                    <p>{it.desc}</p>
                  </div>
                  <div className={s.phoneWrap} aria-hidden="true">
                    <i className={s.ring} />
                    <div className={s.phone}>
                      <span className={s.notch} />
                      <span className={s.phoneBrand}>E-CLASS</span>
                      <span className={s.phoneFocus}><i>{it.icon}</i><b>{it.title}</b></span>
                      {[0, 1, 2].map((r) => (
                        <span key={r} className={s.phoneRow}>
                          <span className={s.fill} style={{ "--w": `${widths[(r + i) % 3]}%` } as CSSProperties} />
                        </span>
                      ))}
                    </div>
                    <span className={s.chipF}>{tags[i % tags.length]}</span>
                  </div>
                </div>

                {on && <span className={s.timer} onAnimationEnd={() => go(i + 1)} aria-hidden="true" />}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}