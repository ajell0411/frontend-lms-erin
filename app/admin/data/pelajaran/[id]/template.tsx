"use client";
import { usePathname, useRouter } from "next/navigation";
type P = { children: React.ReactNode };
export default function Template({ children }: P) {
  const path = usePathname();
  const router = useRouter();
  const list = path.replace(/(\/data\/(kelas|pelajaran))\/.*$/, "$1");
  const back = () => router.push(list);
  const btn = <button type="button" onClick={back}>&larr;<span>Kembali</span></button>;
  return <><div className="backbar">{btn}</div>{children}</>;
}
