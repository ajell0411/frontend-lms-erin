"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import Reveal from "./components/Reveal";
import LoginModal from "./components/LoginModal";
import KegiatanShowcase from "./components/KegiatanShowcase";
import FiturShowcase from "./components/FiturShowcase";
import AlurShowcase from "./components/AlurShowcase";
import { ThemeToggle } from "@/components/ThemeToggle";
import styles from "./page.module.css";

const manfaat = [
  { icon: "\u{1F393}", title: "Untuk Siswa", desc: "Temukan materi, tenggat tugas, asesmen, dan hasil belajar yang tersedia untuk akunmu." },
  { icon: "\u{1F469}\u{200D}\u{1F3EB}", title: "Untuk Guru", desc: "Bagikan materi, kelola tugas, siapkan asesmen, dan ikuti perkembangan kelas." },
  { icon: "\u{1F3EB}", title: "Untuk Sekolah", desc: "Dukung kegiatan akademik dengan pengelolaan kelas dan informasi pembelajaran yang terpusat." },
];

const fitur = [
  { icon: "\u{1F4DA}", title: "Materi Pembelajaran", desc: "Akses bahan belajar dan referensi yang dibagikan guru di kelas." },
  { icon: "\u{1F4DD}", title: "Tugas dan Tenggat", desc: "Lihat instruksi, batas pengumpulan, dan kumpulkan tugas secara online." },
  { icon: "\u{2705}", title: "Kuis dan Asesmen", desc: "Ikuti kuis atau ujian yang disediakan untuk kegiatan belajar." },
  { icon: "\u{1F4CA}", title: "Rekap Nilai", desc: "Pantau hasil belajar dan nilai yang telah dibagikan oleh guru." },
  { icon: "\u{1F465}", title: "Manajemen Akun", desc: "Kelola akun sesuai peran dan kewenangan di lingkungan sekolah." },
];

const alur = [
  { step: 1, title: "Login Akun", desc: "Masuk menggunakan akun yang diberikan oleh sekolah." },
  { step: 2, title: "Pilih Kelas", desc: "Buka kelas dan mata pelajaran yang tersedia untukmu." },
  { step: 3, title: "Pelajari Materi", desc: "Baca bahan belajar yang dibagikan guru." },
  { step: 4, title: "Kerjakan Tugas atau Asesmen", desc: "Ikuti instruksi dan tenggat yang tercantum di kelas." },
  { step: 5, title: "Pantau Hasil", desc: "Lihat hasil belajar yang telah tersedia di akunmu." },
];

const kegiatan = [
  { icon: "\u{1F4DA}", title: "Materi", desc: "Mulai dari bahan belajar yang dibagikan guru.", meta: "01 / PELAJARI" },
  { icon: "\u{1F4DD}", title: "Tugas", desc: "Pahami instruksi, siapkan jawaban, lalu kumpulkan sebelum tenggat.", meta: "02 / KERJAKAN" },
  { icon: "\u{2705}", title: "Kuis", desc: "Uji pemahaman melalui asesmen yang tersedia di kelas.", meta: "03 / EVALUASI" },
  { icon: "\u{1F4C8}", title: "Hasil", desc: "Tinjau nilai dan umpan balik yang telah dibagikan.", meta: "04 / TINJAU" },
];

const alurDir = ["left", "up", "zoom", "up", "right"] as const;

export default function LandingPage() {
  const [pressed, setPressed] = useState<string | null>(null);
  const [groupPhotoZoomed, setGroupPhotoZoomed] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const groupPhotoRef = useRef<HTMLDivElement>(null);
  const heroImageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const journeySectionRef = useRef<HTMLElement>(null);
  const journeyTrackRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const closeLogin = useCallback(() => setLoginOpen(false), []);

  // Scroll halus untuk klik menu (#tentang, #fitur, dst.)
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = "smooth";
    return () => {
      html.style.scrollBehavior = prev;
    };
  }, []);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 40);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (progressRef.current) {
          const p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
          progressRef.current.style.transform = `scaleX(${p})`;
        }
        if (heroImageRef.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          heroImageRef.current.style.setProperty("--parallax-y", `${Math.min(window.scrollY * 0.035, 24)}px`);
        }
        const journey = journeySectionRef.current;
        const track = journeyTrackRef.current;
        if (journey && track) {
          const isMobile = window.matchMedia("(max-width: 768px)").matches;
          if (!isMobile) {
            const travel = Math.max(track.scrollWidth - window.innerWidth, 0);
            journey.style.height = `${window.innerHeight + travel}px`;
            const rect = journey.getBoundingClientRect();
            const scrollRange = Math.max(journey.offsetHeight - window.innerHeight, 1);
            const progress = Math.max(0, Math.min(-rect.top / scrollRange, 1));
            track.style.transform = `translate3d(${-travel * progress}px, 0, 0)`;
          } else {
            journey.style.height = "auto";
            track.style.transform = "none";
          }
        }
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    function closeGroupPhotoZoom(event: PointerEvent) {
      if (!groupPhotoRef.current?.contains(event.target as Node)) {
        setGroupPhotoZoomed(false);
      }
    }
    document.addEventListener("pointerdown", closeGroupPhotoZoom);
    return () => document.removeEventListener("pointerdown", closeGroupPhotoZoom);
  }, []);

  const clickable = (id: string, base: string, active: string) => ({
    className: `${base} ${styles.clickable} ${pressed === id ? active : ""}`,
    role: "button" as const,
    tabIndex: 0,
    onClick: () => setPressed(id),
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setPressed(id);
      }
    },
    onAnimationEnd: (e: React.AnimationEvent) => {
      if (e.target === e.currentTarget) setPressed(null);
    },
  });

  return (
    <div className={`${styles.page} landing-page`}>
      {/* Garis progress scroll di paling atas */}
      <div ref={progressRef} className={styles.progress} aria-hidden="true" />

      {/* Gambar background paling belakang (tetap diam saat scroll) */}
      <div className={styles.bgLayer} aria-hidden="true">
        <div className={styles.bgImage} />
        <div className={styles.bgOverlay} />
      </div>

      <div className={styles.content}>
        {/* Navbar */}
        <header className={`${styles.header} ${scrolled ? styles.headerScrolled : ""}`}>
          <div className={styles.headerInner}>
            <Reveal direction="down" once>
              <div className={styles.logoGroup}>
                <Image src="/lo.png" alt="Logo E-CLASS" width={48} height={48} className={styles.logoBox} />
                <div>
                  <p className={styles.logoName}>E-CLASS</p>
                  <p className={styles.logoSub}>Learning Management System</p>
                </div>
              </div>
            </Reveal>

            <Reveal direction="down" delay={150} once>
              <div className={styles.rightGroup}>
                <nav id="landing-navigation" className={`${styles.nav} ${mobileMenuOpen ? styles.navOpen : ""}`} aria-label="Navigasi utama">
                  <a href="#tentang" onClick={() => setMobileMenuOpen(false)}>Tentang</a>
                  <a href="#manfaat" onClick={() => setMobileMenuOpen(false)}>Manfaat</a>
                  <a href="#fitur" onClick={() => setMobileMenuOpen(false)}>Fitur</a>
                  <a href="#alur" onClick={() => setMobileMenuOpen(false)}>Cara Kerja</a>
                  <a href="#faq" onClick={() => setMobileMenuOpen(false)}>FAQ</a>
                  <a href="#kontak" onClick={() => setMobileMenuOpen(false)}>Kontak</a>
                </nav>
                <button type="button" className={styles.mobileMenuBtn} aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"} aria-expanded={mobileMenuOpen} aria-controls="landing-navigation" onClick={() => setMobileMenuOpen((open) => !open)}>
                  <span /><span /><span />
                </button>
                <ThemeToggle />
                <button type="button" className={styles.btnPrimary} onClick={() => setLoginOpen(true)}>Login</button>
              </div>
            </Reveal>
          </div>
        </header>

        {/* Hero */}
        <section id="tentang" className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.heroText}>
              <Reveal direction="down">
                <span className={`${styles.badge} ${styles.heroBadge}`}>Sistem Pembelajaran Digital Terkini</span>
              </Reveal>

              <Reveal direction="zoom" delay={120}>
                <h1 className={styles.heroTitle}>
                  <span>Belajar dan Kelola</span>
                  <br />
                  <span className={styles.heroAccent}>Kelas dalam</span>
                  <br />
                  <span>Satu Tempat</span>
                </h1>
              </Reveal>

              <Reveal direction="up" delay={280}>
                <p className={styles.heroDesc}>
                  E-CLASS membantu siswa dan guru mengakses materi, mengelola tugas,
                  mengikuti asesmen, dan melihat informasi pembelajaran melalui satu
                  platform yang mudah digunakan.
                </p>
              </Reveal>

              <Reveal direction="zoom" delay={440}>
                <div className={styles.heroActions}>
                  <button type="button" className={styles.btnPrimary} onClick={() => setLoginOpen(true)}>Login</button>
                  <a href="#fitur" className={styles.btnOutline}>Lihat Fitur</a>
                </div>
              </Reveal>
            </div>

            <Reveal direction="right" delay={200} duration={1100}>
              <div
                ref={heroImageRef}
                {...clickable("hero", styles.heroImageWrap, styles.popHero)}
                aria-label="Foto ilustrasi E-CLASS, klik untuk animasi"
              >
                <Image
                  src="/cewekk.png"
                  alt="Ilustrasi siswa belajar menggunakan E-CLASS"
                  fill
                  priority
                  unoptimized
                  style={{ objectFit: "contain", objectPosition: "center" }}
                />
                <span className={`${styles.chip} ${styles.chip1}`}>{"\u{1F4DA} Materi"}</span>
                <span className={`${styles.chip} ${styles.chip2}`}>{"\u{1F4DD} Tugas"}</span>
                <span className={`${styles.chip} ${styles.chip3}`}>{"\u{1F4CA} Nilai"}</span>
                <span className={`${styles.chip} ${styles.chip4}`}>{"\u270F\uFE0F Ulangan Harian"}</span>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Manfaat untuk setiap pengguna */}
        <section id="manfaat" className={`${styles.sectionWrap} ${styles.audienceSection}`}>
          <div className={styles.container}>
            <Reveal direction="down"><p className={styles.eyebrow}>Satu Platform, Banyak Peran</p></Reveal>
            <Reveal direction="up" delay={100}><h2 className={styles.sectionTitle}>Dirancang untuk Kegiatan Belajar Bersama</h2></Reveal>
            <Reveal direction="up" delay={180}><p className={styles.sectionDesc}>Setiap pengguna mendapat ruang yang sesuai dengan perannya dalam pembelajaran.</p></Reveal>
            <div className={styles.audienceGrid}>
              {manfaat.map((item, index) => (
                <Reveal key={item.title} direction={index === 0 ? "left" : index === 2 ? "right" : "up"} delay={index * 120} className={styles.cardReveal}>
                  <article className={styles.audienceCard}>
                    <span className={styles.audienceIcon} aria-hidden="true">{item.icon}</span>
                    <h3>{item.title}</h3><p>{item.desc}</p><span className={styles.audienceLine} aria-hidden="true" />
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <FiturShowcase items={fitur} />
        <AlurShowcase items={alur} />


        <KegiatanShowcase items={kegiatan} />

        {/* Persiapan sebelum login */}
        

        {/* Pertanyaan yang sering diajukan */}
        <section id="faq" className={`${styles.sectionWrap} ${styles.faqBg}`}>
          <div className={styles.container}>
            <Reveal direction="down"><p className={styles.eyebrow}>Pusat Bantuan</p></Reveal>
            <Reveal direction="up" delay={100}><h2 className={styles.sectionTitle}>Pertanyaan Umum</h2></Reveal>
            <div className={styles.faqList}>
              {[
                { q: "Bagaimana cara masuk ke E-CLASS?", a: "Pilih Login, lalu masukkan username atau email dan kata sandi akun yang diberikan oleh sekolah." },
                { q: "Bagaimana cara menemukan kelas saya?", a: "Setelah masuk, buka dashboard atau halaman kelas untuk melihat kelas yang tersedia bagi akunmu." },
                { q: "Di mana saya bisa melihat materi dan tugas?", a: "Pilih kelas, lalu buka bagian materi atau tugas. Ikuti instruksi dan tenggat yang tercantum." },
                { q: "Apa yang saya perlukan untuk mulai belajar?", a: "Gunakan akun dari sekolah dan perangkat yang terhubung ke internet." },
                { q: "Saya belum memiliki akun atau lupa kata sandi. Apa yang harus dilakukan?", a: "Hubungi admin sekolah agar akun atau aksesmu dapat dibantu." },
              ].map((item, index) => (
                <Reveal key={item.q} direction="up" delay={index * 90}>
                  <details className={styles.faqItem}>
                    <summary>{item.q}</summary>
                    <p>{item.a}</p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className={styles.ctaBanner}>
          <div className={styles.ctaCard}>
            <Reveal direction="left">
              <div>
                <span className={styles.badge}>Terobosan Edukasi Digital</span>
                <h3 className={styles.ctaTitle}>Siap Melanjutkan Kegiatan Belajar?</h3>
                <p className={styles.ctaText}>
                  Masuk ke E-CLASS untuk membuka kelas, materi, tugas, dan asesmen
                  yang tersedia untuk akunmu.
                </p>
                <button type="button" className={styles.btnPrimary} style={{ marginTop: 24, display: "inline-block", border: 0, cursor: "pointer", font: "inherit" }} onClick={() => setLoginOpen(true)}>
                  Login ke E-CLASS
                </button>
              </div>
            </Reveal>

            <Reveal direction="zoom" delay={150}>
              <div
                ref={groupPhotoRef}
                className={`${styles.ctaImageWrap} ${styles.clickable}`}
                role="button"
                tabIndex={0}
                aria-pressed={groupPhotoZoomed}
                data-zoomed={groupPhotoZoomed}
                onClick={() => setGroupPhotoZoomed((zoomed) => !zoomed)}
                onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setGroupPhotoZoomed((zoomed) => !zoomed);
                  }
                }}
                aria-label="Foto siswa dan guru, klik untuk animasi"
              >
                <span className={styles.ctaPhotoClip}>
                  <Image
                    src="/bareng.png"
                    alt="Siswa dan guru berdiskusi menggunakan laptop"
                    fill
                    unoptimized
                    className={styles.ctaPhoto}
                    style={{ objectFit: "contain" }}
                  />
                </span>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Footer */}
        <footer id="kontak" className={styles.footer}>
          <div className={styles.footerInner}>
            <div className={styles.footerGrid}>
              <Reveal direction="up">
                <div>
                  <div className={styles.footerBrand}>
                    <span className={styles.footerLogoBox}>
                      <Image src="/lo.png" alt="Logo E-CLASS" width={48} height={48} className={styles.logoBox} />
                    </span>
                    <span>E-CLASS</span>
                  </div>
                  <p className={styles.footerDesc}>
                    E-CLASS adalah ekosistem sistem manajemen pembelajaran digital
                    terpadu yang dirancang untuk mendukung interaksi belajar yang
                    aktif, transparan, dan menyenangkan.
                  </p>
                </div>
              </Reveal>

              <Reveal direction="up" delay={120}>
                <div>
                  <h4 className={styles.footerHeading}>Profil</h4>
                  <ul className={styles.footerList}>
                    <li><a href="#tentang">Tentang E-CLASS</a></li>
                    <li><a href="#manfaat">Untuk siapa</a></li>
                    <li><a href="#persiapan">Cara memulai</a></li>
                    <li><a href="#faq">Pusat bantuan</a></li>
                  </ul>
                </div>
              </Reveal>

              <Reveal direction="up" delay={240}>
                <div>
                  <h4 className={styles.footerHeading}>Fitur</h4>
                  <ul className={styles.footerList}>
                    <li><a href="#fitur">Materi dan modul</a></li>
                    <li><a href="#fitur">Tugas dan asesmen</a></li>
                    <li><a href="#fitur">Rekap nilai</a></li>
                    <li><a href="#alur">Alur penggunaan</a></li>
                  </ul>
                </div>
              </Reveal>

              <Reveal direction="up" delay={360}>
                <div>
                  <h4 className={styles.footerHeading}>Kontak</h4>
                  <ul className={styles.footerList}>
                    <li>support@eclass.sch.id</li>
                    <li>0812 900 0788</li>
                    <li>Gedung Edu.Center Lt. 4, Jakarta Selatan, Indonesia</li>
                  </ul>
                </div>
              </Reveal>
            </div>
          </div>

          {/* Tanpa Reveal supaya tidak ada ruang kosong/warna di bawah copyright */}
          <div className={styles.footerBottom}>
            <span>&copy; 2026 E-CLASS LMS. Hak Cipta Dilindungi Undang-Undang.</span>
            <span className={styles.footerDot} aria-hidden="true" />
            <span>
              Dibuat oleh <strong className={styles.footerMaker}>RBN</strong>
            </span>
          </div>
        </footer>
      </div>
      {loginOpen && <LoginModal onClose={closeLogin} />}
    </div>
  );
}
