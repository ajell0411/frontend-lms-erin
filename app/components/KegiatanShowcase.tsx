"use client";

import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";
import WaveBackground, { paint } from "./WaveBackground";
import s from "./fituralur.module.css";

type Item = { icon: string; title: string; desc: string };
type Props = { items: readonly object[]; title?: string; accent?: string; lead?: string };

const fallbackIcons = ["\u{1F4DA}", "\u{1F3A5}", "\u{1F4DD}", "\u{1F4AC}", "\u{1F3C6}", "\u{1F4C5}", "\u{1F9E0}", "\u{1F4A1}"];
const str = (v: unknown) => (typeof v === "string" ? v : "");

// Membaca data kegiatan dengan nama field yang fleksibel
function normalize(items: readonly object[]): Item[] {
  return items.map((raw, i) => {
    const r = raw as Record<string, unknown>;
    return {
      icon: str(r.icon) || str(r.emoji) || fallbackIcons[i % fallbackIcons.length],
      title: str(r.title) || str(r.judul) || str(r.name) || str(r.nama) || `Kegiatan ${i + 1}`,
      desc: str(r.desc) || str(r.description) || str(r.deskripsi) || str(r.text) || "",
    };
  });
}

export default function KegiatanShowcase({
  items,
  title = "Kegiatan belajar",
  accent = "yang lebih terarah",
  lead = "Arahkan kursor ke salah satu kegiatan, lalu klik kartunya untuk melihat detail.",
}: Props) {
  const list = normalize(items);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const n = list.length;

  // Berganti otomatis tiap 3,5 detik
  useEffect(() => {
    if (paused || open !== null || n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setActive((a) => (a + 1) % n), 3500);
    return () => window.clearInterval(t);
  }, [paused, open, n]);

  // Geser deretan agar item aktif ada di tengah (hanya kalau kursor tidak di atasnya)
  useEffect(() => {
    const tr = track.current;
    const el = tr?.children[active] as HTMLElement | undefined;
    if (paused || !tr || !el || tr.scrollWidth <= tr.clientWidth) return;
    tr.scrollTo({ left: el.offsetLeft - (tr.clientWidth - el.offsetWidth) / 2, behavior: "smooth" });
  }, [active, paused]);

  if (n === 0) return null;
  const cur = open !== null ? list[open] : null;

  return (
    <section id="kegiatan" className={`${s.section} ${s.kgSection}`} aria-labelledby="kegiatan-title">
      <WaveBackground from="left" />
      <div className={s.inner}>
        <div className={s.kgHead}>
          <div>
            <Reveal direction="down"><p className={s.eyebrow}>Kegiatan</p></Reveal>
            <Reveal direction="up" delay={100}>
              <h2 id="kegiatan-title" className={s.title}>{title}<em>{accent}</em></h2>
            </Reveal>
            <Reveal direction="up" delay={180}><p className={s.lead}>{lead}</p></Reveal>
          </div>
          {open === null && (
            <div className={s.kgArrows}>
              <button type="button" aria-label="Sebelumnya" onClick={() => setActive((active - 1 + n) % n)}>{"\u2190"}</button>
              <button type="button" aria-label="Berikutnya" onClick={() => setActive((active + 1) % n)}>{"\u2192"}</button>
            </div>
          )}
        </div>

        {cur && open !== null ? (
          <div className={s.kgPanel} key={open} style={paint(open)}>
            <div className={s.kgPanelL}>
              <span className={s.kgPanelTag}>Kegiatan {String(open + 1).padStart(2, "0")}</span>
              <span className={s.kgGhost} aria-hidden="true">{String(open + 1).padStart(2, "0")}</span>
              <span className={s.kgPanelFig} aria-hidden="true">{cur.icon}</span>
            </div>
            <div className={s.kgPanelR}>
              <button type="button" className={s.kgBack} onClick={() => setOpen(null)}>{"\u2190"} Kembali</button>
              <h3>{cur.title}</h3>
              <p>{cur.desc}</p>
              <div className={s.kgOthers}>
                <small>Kegiatan lainnya</small>
                <div className={s.kgPicks}>
                  {list.map((k, i) => (
                    <button
                      key={i}
                      type="button"
                      className={s.kgPick}
                      data-on={i === open}
                      aria-label={k.title}
                      title={k.title}
                      style={paint(i)}
                      onClick={() => { setOpen(i); setActive(i); }}
                    >
                      {k.icon}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <Reveal direction="up" delay={220}>
            <div ref={track} className={s.kgTrack} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
              {list.map((k, i) => (
                <button
                  key={i}
                  type="button"
                  className={s.kgItem}
                  data-on={i === active}
                  style={paint(i)}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => (i === active ? setOpen(i) : setActive(i))}
                >
                  <span className={s.kgCard}>
                    <span className={s.kgCardTop}><small>Kegiatan {String(i + 1).padStart(2, "0")}</small><b>{k.title}</b></span>
                    <span className={s.kgPlus}><span>Lihat detail</span><i>+</i></span>
                  </span>
                  <span className={s.kgFig} aria-hidden="true">{k.icon}</span>
                  <span className={s.kgName}>{k.title}</span>
                </button>
              ))}
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}