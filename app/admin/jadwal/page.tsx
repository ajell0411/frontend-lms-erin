"use client";

import { useCallback, useEffect, useState } from "react";
import SearchableSelect from "@/components/SearchableSelect";
import {
  hapusAdminJadwal,
  listAdminGuruKelas,
  listAdminJadwal,
  listGuru,
  listKelas,
  listPelajaran,
  tambahAdminJadwal,
  tambahAdminGuruKelas,
  ubahAdminJadwal,
  type AdminJadwal,
  type AdminJadwalInput,
  type GuruAccount,
  type GuruKelasAssignment,
  type KelasRecord,
  type PelajaranRecord,
} from "@/lib/api";
import styles from "./page.module.css";

const DAYS = ["senin", "selasa", "rabu", "kamis", "jumat", "sabtu", "minggu"] as const;
type Day = typeof DAYS[number];
type Form = { guru_id: string; kelas_id: string; pelajaran_id: string; hari: Day; jam_mulai: string; jam_selesai: string };
const EMPTY: Form = { guru_id: "", kelas_id: "", pelajaran_id: "", hari: "senin", jam_mulai: "", jam_selesai: "" };

function message(error: unknown) {
  return error instanceof Error ? error.message : "Terjadi kesalahan. Silakan coba lagi.";
}

function dayName(day: string) {
  return day.charAt(0).toUpperCase() + day.slice(1);
}

export default function AdminJadwalPage() {
  const [schedule, setSchedule] = useState<AdminJadwal[]>([]);
  const [assignments, setAssignments] = useState<GuruKelasAssignment[]>([]);
  const [teachers, setTeachers] = useState<GuruAccount[]>([]);
  const [classes, setClasses] = useState<KelasRecord[]>([]);
  const [subjects, setSubjects] = useState<PelajaranRecord[]>([]);
  const [form, setForm] = useState<Form>(EMPTY);
  const [editing, setEditing] = useState<AdminJadwal | null>(null);
  const [deleting, setDeleting] = useState<AdminJadwal | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [teacherSearch, setTeacherSearch] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const [rows, teacherAssignments, teacherRows, classRows, subjectRows] = await Promise.all([
        listAdminJadwal(),
        listAdminGuruKelas(),
        listGuru(),
        listKelas(),
        listPelajaran(),
      ]);
      setSchedule(rows);
      setAssignments(teacherAssignments);
      setTeachers(teacherRows);
      setClasses(classRows);
      setSubjects(subjectRows);
    } catch (reason) {
      setError(message(reason));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  function edit(item: AdminJadwal) {
    setEditing(item);
    setForm({
      guru_id: String(item.guru_id),
      kelas_id: String(item.kelas_id),
      pelajaran_id: String(item.pelajaran_id),
      hari: item.hari as Day,
      jam_mulai: item.jam_mulai,
      jam_selesai: item.jam_selesai,
    });
    setError("");
    setSuccess("");
  }

  function cancelEdit() {
    setEditing(null);
    setForm(EMPTY);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!form.guru_id || !form.kelas_id || !form.pelajaran_id || !form.jam_mulai || !form.jam_selesai) {
      setError("Pilih guru, kelas, mata pelajaran, dan lengkapi jam mulai serta jam selesai.");
      return;
    }
    if (form.jam_selesai <= form.jam_mulai) {
      setError("Jam selesai harus setelah jam mulai.");
      return;
    }
    let assignment = assignments.find((item) =>
      item.guru_id === Number(form.guru_id) &&
      item.kelas_id === Number(form.kelas_id) &&
      item.pelajaran_id === Number(form.pelajaran_id),
    );
    setSaving(true);
    try {
      if (!assignment) {
        const newAssignment = await tambahAdminGuruKelas({
          guru_id: Number(form.guru_id),
          kelas_id: Number(form.kelas_id),
          pelajaran_id: Number(form.pelajaran_id),
        });
        assignment = newAssignment;
        setAssignments((current) => current.some((item) => item.id === newAssignment.id) ? current : [...current, newAssignment]);
      }
      const input: AdminJadwalInput = {
        guru_kelas_id: assignment.id,
        hari: form.hari,
        jam_mulai: form.jam_mulai,
        jam_selesai: form.jam_selesai,
      };
      if (editing) {
        await ubahAdminJadwal(editing.id, input);
        setSuccess("Jadwal berhasil diperbarui.");
      } else {
        await tambahAdminJadwal(input);
        setSuccess("Jadwal berhasil ditambahkan.");
      }
      cancelEdit();
      await load();
    } catch (reason) {
      setError(message(reason));
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!deleting) return;
    setSaving(true);
    setError("");
    try {
      await hapusAdminJadwal(deleting.id);
      setSuccess("Jadwal berhasil dihapus.");
      setDeleting(null);
      await load();
    } catch (reason) {
      setError(message(reason));
    } finally {
      setSaving(false);
    }
  }

  const teacherOptions = teachers.map((item) => ({ value: String(item.id), label: item.nama }));
  const selectedTeacher = teachers.find((item) => String(item.id) === form.guru_id);
  const selectedTeacherAssignments = assignments.filter((item) => String(item.guru_id) === form.guru_id);
  const teacherSubjectIDs = new Set([
    ...(selectedTeacher?.pelajaran_ids ?? []),
    ...(selectedTeacher?.pelajaran_id ? [selectedTeacher.pelajaran_id] : []),
    ...selectedTeacherAssignments.map((item) => item.pelajaran_id),
  ]);
  const classOptions = classes.map((item) => ({ value: String(item.id), label: `${item.nama} (${item.tingkat})` }));
  const subjectOptions = subjects.filter((item) => teacherSubjectIDs.has(item.id)).map((item) => ({ value: String(item.id), label: item.nama }));
  const filteredSchedule = schedule.filter((item) =>
    item.guru_nama.toLocaleLowerCase("id-ID").includes(teacherSearch.trim().toLocaleLowerCase("id-ID")),
  );

  function chooseTeacher(value: string) {
    const teacher = teachers.find((item) => String(item.id) === value);
    const assignmentSubjectIDs = assignments
      .filter((item) => String(item.guru_id) === value)
      .map((item) => item.pelajaran_id);
    const subjectIDs = new Set([
      ...(teacher?.pelajaran_ids ?? []),
      ...(teacher?.pelajaran_id ? [teacher.pelajaran_id] : []),
      ...assignmentSubjectIDs,
    ]);
    const options = subjects.filter((item) => subjectIDs.has(item.id));
    setForm((current) => ({
      ...current,
      guru_id: value,
      kelas_id: "",
      pelajaran_id: options.length === 1 ? String(options[0].id) : "",
    }));
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}><div><h1>Jadwal Mengajar</h1><p>Guru, termasuk wali kelas, dapat dijadwalkan mengajar di kelas mana pun.</p></div></header>
      {error && <p className={styles.error} role="alert">{error}</p>}
      {success && <p className={styles.success} role="status">{success}</p>}
      <form className={styles.form} onSubmit={submit}>
        <h2>{editing ? "Edit Jadwal" : "Tambah Jadwal"}</h2>
        <label className={styles.field}>
          <span>Guru</span>
          <SearchableSelect value={form.guru_id} onChange={chooseTeacher} options={teacherOptions} placeholder="Cari nama guru..." ariaLabel="Cari guru untuk jadwal" disabled={saving || teacherOptions.length === 0} />
          {teacherOptions.length === 0 && <small>Tambahkan akun guru terlebih dahulu.</small>}
        </label>
        <label className={styles.field}>
          <span>Kelas</span>
          <SearchableSelect value={form.kelas_id} onChange={(value) => setForm({ ...form, kelas_id: value, pelajaran_id: "" })} options={classOptions} placeholder={form.guru_id ? "Cari kelas..." : "Pilih guru terlebih dahulu..."} ariaLabel="Cari kelas untuk jadwal" disabled={saving || !form.guru_id || classOptions.length === 0} />
        </label>
        <label className={styles.field}>
          <span>Mata pelajaran</span>
          {subjectOptions.length === 1 ? (
            <input value={subjectOptions[0].label} readOnly aria-label="Mata pelajaran guru" />
          ) : (
            <SearchableSelect value={form.pelajaran_id} onChange={(value) => setForm({ ...form, pelajaran_id: value })} options={subjectOptions} placeholder={form.guru_id ? "Cari mata pelajaran..." : "Pilih guru terlebih dahulu..."} ariaLabel="Cari mata pelajaran untuk jadwal" disabled={saving || !form.guru_id || subjectOptions.length === 0} />
          )}
          {form.guru_id && subjectOptions.length === 0 && <small>Atur mata pelajaran guru di menu akun guru terlebih dahulu.</small>}
        </label>
        <label className={styles.field}>
          <span>Hari</span>
          <select value={form.hari} onChange={(event) => setForm({ ...form, hari: event.target.value as Day })} disabled={saving}>
            {DAYS.map((day) => <option key={day} value={day}>{dayName(day)}</option>)}
          </select>
        </label>
        <label className={styles.field}>
          <span>Jam mulai</span>
          <input type="time" value={form.jam_mulai} onChange={(event) => setForm({ ...form, jam_mulai: event.target.value })} disabled={saving} />
        </label>
        <label className={styles.field}>
          <span>Jam selesai</span>
          <input type="time" value={form.jam_selesai} onChange={(event) => setForm({ ...form, jam_selesai: event.target.value })} disabled={saving} />
        </label>
        <div className={styles.actions}>
          {editing && <button type="button" className={styles.cancel} onClick={cancelEdit} disabled={saving}>Batal</button>}
          <button type="submit" className={styles.submit} disabled={saving || loading || teacherOptions.length === 0}>{saving ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Tambah Jadwal"}</button>
        </div>
      </form>

      <label className={`${styles.field} ${styles.searchField}`}>
        <span>Cari nama guru pada jadwal</span>
        <input type="search" value={teacherSearch} onChange={(event) => setTeacherSearch(event.target.value)} placeholder="Ketik nama guru..." />
      </label>

      {loading ? <p className={styles.state}>Memuat jadwal...</p> : schedule.length === 0 ? <p className={styles.state}>Belum ada jadwal mengajar.</p> : filteredSchedule.length === 0 ? <p className={styles.state}>Tidak ada jadwal untuk nama guru tersebut.</p> : <div className={styles.days}>
        {DAYS.map((day) => {
          const rows = filteredSchedule.filter((item) => item.hari === day).sort((a, b) => a.jam_mulai.localeCompare(b.jam_mulai));
          if (!rows.length) return null;
          return <section className={styles.day} key={day}>
            <h2>{dayName(day)}</h2>
            {rows.map((item) => <article className={styles.schedule} key={item.id}>
              <div><strong>{item.jam_mulai} - {item.jam_selesai}</strong><b>{item.guru_nama}</b><span>{item.kelas_nama} - {item.pelajaran_nama}</span></div>
              <div className={styles.actions}><button type="button" className={styles.cancel} onClick={() => edit(item)}>Edit</button><button type="button" className={styles.delete} onClick={() => setDeleting(item)}>Hapus</button></div>
            </article>)}
          </section>;
        })}
      </div>}

      {deleting && <div className={styles.overlay} onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setDeleting(null); }}>
        <section className={styles.confirm} role="alertdialog" aria-modal="true" aria-labelledby="delete-title">
          <h2 id="delete-title">Hapus jadwal?</h2>
          <p>Jadwal {deleting.kelas_nama} - {deleting.pelajaran_nama} pada {dayName(deleting.hari)} akan dihapus.</p>
          <div className={styles.actions}><button type="button" className={styles.cancel} onClick={() => setDeleting(null)} disabled={saving}>Batal</button><button type="button" className={styles.delete} onClick={() => void remove()} disabled={saving}>{saving ? "Menghapus..." : "Ya, Hapus"}</button></div>
        </section>
      </div>}
    </div>
  );
}
