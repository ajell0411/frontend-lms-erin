import { apiFetch } from "@/lib/api";

export type ImporKesalahan = { baris: number; username: string; alasan: string };
export type ImporHasil = { total: number; berhasil: number; gagal: number; kesalahan: ImporKesalahan[] };

function bukaData<T>(respons: unknown): T {
  const bungkus = respons as { data?: T };
  return (bungkus && bungkus.data !== undefined ? bungkus.data : respons) as T;
}

export async function imporSiswa(kelasId: number, file: File): Promise<ImporHasil> {
  const form = new FormData();
  form.append("file", file);
  form.append("kelas_id", String(kelasId));
  return bukaData<ImporHasil>(await apiFetch<unknown>("/siswa/impor", { method: "POST", body: form }));
}

export async function imporGuru(pelajaranId: number, file: File): Promise<ImporHasil> {
  const form = new FormData();
  form.append("file", file);
  form.append("pelajaran_id", String(pelajaranId));
  return bukaData<ImporHasil>(await apiFetch<unknown>("/guru/impor", { method: "POST", body: form }));
}

export async function unduhTemplate(jenis: "siswa" | "guru"): Promise<void> {
  const respons = await apiFetch<unknown>(`/${jenis}/impor/template?json=1`);
  const berkas = bukaData<{ nama: string; base64: string }>(respons);
  const biner = atob(berkas.base64);
  const bytes = new Uint8Array(biner.length);
  for (let i = 0; i < biner.length; i++) bytes[i] = biner.charCodeAt(i);
  const blob = new Blob([bytes], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = berkas.nama;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
