"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./MenuSearch.module.css";

export type MenuSearchItem = {
  label: string;
  href: string;
  category?: string;
};

type Props = {
  items: MenuSearchItem[];
  value: string;
  onChange: (value: string) => void;
};

export function MenuSearch({ items, value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const query = value.trim().toLocaleLowerCase("id");
  const results = query
    ? items.filter((item) => `${item.label} ${item.category ?? ""}`.toLocaleLowerCase("id").includes(query)).slice(0, 8)
    : [];
  const showResults = open && Boolean(query);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className={styles.root} ref={root}>
      <label className={styles.field}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
        <input
          type="search"
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Cari menu..."
          aria-label="Cari menu navigasi"
          aria-controls={showResults ? "header-menu-search-results" : undefined}
          aria-autocomplete="list"
        />
      </label>
      {showResults && (
        <section className={styles.results} id="header-menu-search-results" aria-label="Hasil pencarian menu">
          <header className={styles.resultsHeader}>
            <strong>Hasil pencarian</strong>
            <span>{results.length}</span>
          </header>
          {results.length ? (
            <div className={styles.resultList}>
              {results.map((item) => (
                <Link
                  className={styles.result}
                  href={item.href}
                  key={item.href}
                  onClick={() => {
                    onChange("");
                    setOpen(false);
                  }}
                >
                  <span className={styles.resultIcon} aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M4 5h16M4 12h16M4 19h10" /></svg>
                  </span>
                  <span className={styles.resultText}>
                    {item.category && <small>{item.category}</small>}
                    <strong>{item.label}</strong>
                  </span>
                  <svg className={styles.resultArrow} viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </Link>
              ))}
            </div>
          ) : (
            <p className={styles.empty}>Menu tidak ditemukan.</p>
          )}
          <footer className={styles.resultsFooter}>Pilih menu untuk membuka halaman</footer>
        </section>
      )}
    </div>
  );
}
