"use client";

import { useState } from "react";
import s from "./kelas.module.css";

export type Kegiatan = { icon: string; title: string; desc: string; meta: string };
const tags = ["Bahan belajar", "Kumpulkan online", "Asesmen kelas", "Pantau progres"];
const dots = [[8, 20, 10], [22, 88, 14], [78, 10, 8], [90, 70, 12]];
const pad = (v: number) => String(v).padStart(2, "0");

export default function JourneyShowcase({ items }: { items: Kegiatan[] }) {
  const [active, setActive] = useState(0);
  const n = items.length;
  const it = items[active];
  if (!it) return null;

  return (
    <section id="kelas" className={s.kelas} aria-labelledby="kelas-title">
      <div className={s.inner}>
        <div>
          <p className={s.eyebrow}>Kegiatan dalam Kelas</p>
          <h2 id="kelas-title" className={s.title}>Dari Materi <em>hingga Hasil</em></h2>
          <ol className={s.steps}>
            {items.map((k, i) => {
              const on = i === active;
              return (
                <li key={k.title} className={s.step} data-on={on}>
                  <button type="button" aria-expanded={on} onClick={() => setActive(i)}>
                    <span className={s.num}>{pad(i + 1)}</span>{k.title}
                  </button>
                  <div className={s.body}><div><p>{k.desc}</p></div></div>
                  {on && <span className={s.timer} aria-hidden="true" onAnimationEnd={() => setActive((i + 1) % n)} />}
                </li>
              );
            })}
          </ol>
        </div>

        <div className={s.visual} aria-hidden="true">
          {dots.map(([t, l, z], i) => (
            <i key={i} className={s.dot} style={{ top: `${t}%`, left: `${l}%`, width: z, height: z, animationDelay: `${i * -1.4}s` }} />
          ))}
          <i className={s.ring} />
          <span className={s.blob} />
          <span key={`i${active}`} className={s.icon}>{it.icon}</span>
          <span key={`a${active}`} className={`${s.chip} ${s.chipA}`}>{it.meta}</span>
          <span key={`b${active}`} className={`${s.chip} ${s.chipB}`}>{tags[active % tags.length]}</span>
        </div>
      </div>
    </section>
  );
}