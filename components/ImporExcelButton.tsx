"use client";

import { useEffect, useState } from "react";
import { listJurusan, listKelas, listPelajaran } from "@/lib/api";
import type { JurusanRecord, KelasRecord, PelajaranRecord } from "@/lib/api";
import { imporGuru, imporSiswa, unduhTemplate } from "@/lib/impor";
import type { ImporHasil } from "@/lib/impor";
import styles from "./ImporExcelButton.module.css";

type Props = { jenis: "siswa" | "guru"; onDone: () => void };

function pesan(error: unknown): string {
  return error instanceof Error ? error.message : "Terjadi kesalahan. Silakan coba lagi.";
}

export default function ImporExcelButton({ jenis, onDone }: Props) {
  const [open, setOpen] = useState(false);
  const [kelas, setKelas] = useState<KelasRecord[]>([]);
  const [jurusan, setJurusan] = useState<JurusanRecord[]>([]);
  const [jurusanId, setJurusanId] = useState("");
  const [pelajaran, setPelajaran] = useState<PelajaranRecord[]>([]);
  const [pelajaranId, setPelajaranId] = useState("");
  const [kelasId, setKelasId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [hasil, setHasil] = useState<ImporHasil | null>(null);
  const label = jenis === "siswa" ? "Siswa" : "Guru";

  useEffect(() => {
    if (!open || jenis !== "siswa") return;
    let active = true;
    void listJurusan()
      .then((rows) => { if (active) setJurusan(rows); })
      .catch((e: unknown) => { if (active) setError("Data jurusan gagal dimuat: " + pesan(e)); });
    return () => { active = false; };
  }, [open, jenis]);

  useEffect(() => {
    if (!open || jenis !== "siswa" || !jurusanId) return;
    let active = true;
    void listKelas(Number(jurusanId))
      .then((rows) => { if (active) setKelas(rows); })
      .catch((e: unknown) => { if (active) setError("Data kelas gagal dimuat: " + pesan(e)); });
    return () => { active = false; };
  }, [open, jenis, jurusanId]);

  useEffect(() => {
    if (!open || jenis !== "guru") return;
    let active = true;
    void listPelajaran()
      .then((rows) => { if (active) setPelajaran(rows); })
      .catch((e: unknown) => { if (active) setError("Data pelajaran gagal dimuat: " + pesan(e)); });
    return () => { active = false; };
  }, [open, jenis]);

  function tutup() {
    if (busy) return;
    const perluMuatUlang = hasil !== null && hasil.berhasil > 0;
    setOpen(false);
    setFile(null);
    setKelasId("");
    setJurusanId("");
    setPelajaranId("");
    setKelas([]);
    setError("");
    setHasil(null);
    if (perluMuatUlang) onDone();
  }

  useEffect(() => {
    if (!open) return;
    const key = (event: KeyboardEvent) => { if (event.key === "Escape" && !busy) tutup(); };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  });

  function gantiJurusan(nilai: string) {
    setJurusanId(nilai);
    setKelasId("");
    setKelas([]);
    setError("");
  }

  function pilihFile(terpilih?: File) {
    setError("");
    setHasil(null);
    if (!terpilih) { setFile(null); return; }
    if (!terpilih.name.toLowerCase().endsWith(".xlsx")) { setFile(null); setError("Hanya berkas .xlsx yang diterima."); return; }
    if (terpilih.size > 2 * 1024 * 1024) { setFile(null); setError("Ukuran berkas maksimal 2 MB."); return; }
    setFile(terpilih);
  }

  async function unduh() {
    setError("");
    try { await unduhTemplate(jenis); } catch (e) { setError(pesan(e)); }
  }

  async function kirim() {
    if (!file) return;
    if (jenis === "siswa" && !kelasId) { setError("Kelas wajib dipilih."); return; }
    if (jenis === "guru" && !pelajaranId) { setError("Pelajaran wajib dipilih."); return; }
    setBusy(true);
    setError("");
    setHasil(null);
    try {
      setHasil(jenis === "siswa" ? await imporSiswa(Number(kelasId), file) : await imporGuru(Number(pelajaranId), file));
      setFile(null);
    } catch (e) {
      setError(pesan(e));
    } finally {
      setBusy(false);
    }
  }

  const siap = !!file && (jenis === "guru" ? !!pelajaranId : !!kelasId) && !busy;

  return (
    <>
      <button type="button" className={styles.trigger} onClick={() => setOpen(true)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="m9.5 12.5 5 5m0-5-5 5"/></svg><span>Impor</span></button>
      {open && (
        <div className={styles.overlay} onMouseDown={(event) => { if (event.target === event.currentTarget) tutup(); }}>
          <section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby={`impor-${jenis}-judul`}>
            <header className={styles.header}>
              <div>
                <h2 id={`impor-${jenis}-judul`}>Impor {label}</h2>
                <p>Tambahkan banyak akun sekaligus lewat berkas .xlsx.</p>
              </div>
              <button type="button" className={styles.close} aria-label="Tutup" onClick={tutup}>Tutup</button>
            </header>
            <div className={styles.body}>
              <p className={styles.info}>
                Unduh template, isi datanya, lalu unggah. Format .xlsx, maksimal 500 baris dan 2 MB.
                {jenis === "guru" ? " Pilih pelajaran di sini, kelas diisi di Excel lewat dropdown." : ""}
              </p>
              <button type="button" className={styles.link} onClick={() => void unduh()}>Unduh template {label.toLowerCase()}</button>

              {jenis === "siswa" && (
                <div className={styles.row}>
                  <label className={styles.field}>Jurusan <b>*</b>
                    <select value={jurusanId} onChange={(event) => gantiJurusan(event.target.value)} disabled={busy}>
                      <option value="">Pilih jurusan...</option>
                      {jurusan.map((item) => <option key={item.id} value={item.id}>{item.nama}</option>)}
                    </select>
                    {jurusan.length === 0 && <small>Belum ada jurusan. Tambahkan jurusan terlebih dahulu.</small>}
                  </label>
                  <label className={styles.field}>Kelas <b>*</b>
                    <select value={kelasId} onChange={(event) => setKelasId(event.target.value)} disabled={busy || !jurusanId}>
                      <option value="">{jurusanId ? "Pilih kelas..." : "Pilih jurusan dulu"}</option>
                      {kelas.map((item) => <option key={item.id} value={item.id}>{item.nama + " (" + item.tingkat + ")"}</option>)}
                    </select>
                    {jurusanId && kelas.length === 0 && <small>Belum ada kelas di jurusan ini.</small>}
                  </label>
                </div>
              )}

              {jenis === "guru" && (
                <label className={styles.field}>Pelajaran <b>*</b>
                  <select value={pelajaranId} onChange={(event) => setPelajaranId(event.target.value)} disabled={busy}>
                    <option value="">Pilih pelajaran...</option>
                    {pelajaran.map((item) => <option key={item.id} value={item.id}>{item.nama}</option>)}
                  </select>
                  {pelajaran.length === 0 && <small>Belum ada pelajaran. Tambahkan pelajaran terlebih dahulu.</small>}
                </label>
              )}

              <label className={styles.field}>Berkas Excel <b>*</b>
                <input type="file" accept=".xlsx" disabled={busy} onChange={(event) => { pilihFile(event.target.files?.[0]); event.target.value = ""; }} />
                {file && <small>Dipilih: {file.name}</small>}
              </label>

              {error && <p className={styles.error} role="alert">{error}</p>}

              {hasil && (
                <div className={styles.result} role="status">
                  <strong>{hasil.berhasil} berhasil, {hasil.gagal} gagal (dari {hasil.total} baris)</strong>
                  {hasil.kesalahan.length > 0 && (
                    <div className={styles.tableWrap}>
                      <table>
                        <thead><tr><th>Baris</th><th>Username</th><th>Alasan</th></tr></thead>
                        <tbody>{hasil.kesalahan.map((k, i) => <tr key={`${k.baris}-${i}`}><td>{k.baris}</td><td>{k.username || "-"}</td><td>{k.alasan}</td></tr>)}</tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
            <footer className={styles.actions}>
              <button type="button" className={styles.cancel} onClick={tutup} disabled={busy}>{hasil ? "Selesai" : "Batal"}</button>
              <button type="button" className={styles.submit} onClick={() => void kirim()} disabled={!siap}>{busy ? "Memproses..." : "Impor"}</button>
            </footer>
          </section>
        </div>
      )}
    </>
  );
}
