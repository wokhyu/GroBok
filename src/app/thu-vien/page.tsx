"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BiaSach } from "@/components/chung/BiaSach";
import { KhungTaiLen } from "@/components/library/KhungTaiLen";
import type { Book, Progress } from "@/lib/db";
import { kho } from "@/lib/repo";
import { chuaKhongDau } from "@/lib/vietnamese";

type CachSapXep = "moi-them" | "moi-doc" | "ten";

const CACH_SAP_XEP: { gia_tri: CachSapXep; nhan: string }[] = [
  { gia_tri: "moi-them", nhan: "Mới thêm" },
  { gia_tri: "moi-doc", nhan: "Đang đọc" },
  { gia_tri: "ten", nhan: "Tên sách" },
];

export default function TrangThuVien() {
  const [dsSach, setDsSach] = useState<Book[]>([]);
  const [tienDo, setTienDo] = useState<Map<string, Progress>>(new Map());
  const [tuKhoa, setTuKhoa] = useState("");
  const [sapXep, setSapXep] = useState<CachSapXep>("moi-them");
  const [dangNap, setDangNap] = useState(true);

  useEffect(() => {
    let huy = false;
    Promise.all([kho.layDanhSachSach(), kho.layTatCaTienDo()]).then(
      ([sach, td]) => {
        if (huy) return;
        setDsSach(sach);
        setTienDo(new Map(td.map((t) => [t.bookId, t])));
        setDangNap(false);
      },
    );
    return () => {
      huy = true;
    };
  }, []);

  const hienThi = useMemo(() => {
    const loc = tuKhoa
      ? dsSach.filter(
          (s) =>
            chuaKhongDau(s.title, tuKhoa) || chuaKhongDau(s.author, tuKhoa),
        )
      : dsSach;

    const sx = [...loc];
    if (sapXep === "moi-them") {
      sx.sort((a, b) => b.addedAt - a.addedAt);
    } else if (sapXep === "ten") {
      sx.sort((a, b) => a.title.localeCompare(b.title, "vi"));
    } else {
      // "Đang đọc": cuốn vừa mở gần nhất lên trước, cuốn chưa mở xuống cuối.
      sx.sort((a, b) => (b.lastOpenedAt ?? 0) - (a.lastOpenedAt ?? 0));
    }
    return sx;
  }, [dsSach, tuKhoa, sapXep]);

  async function xoa(sach: Book) {
    const chac = window.confirm(
      `Xoá "${sach.title}" khỏi thư viện? Tiến độ đọc của cuốn này cũng mất theo.`,
    );
    if (!chac) return;
    await kho.xoaSach(sach.id);
    setDsSach((truoc) => truoc.filter((s) => s.id !== sach.id));
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold tracking-tight">Thư viện</h1>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={tuKhoa}
          onChange={(e) => setTuKhoa(e.target.value)}
          placeholder="Tìm sách — gõ không dấu cũng được"
          className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm outline-none"
          style={{
            borderColor: "var(--vien)",
            background: "var(--nen-phu)",
            color: "var(--chu)",
          }}
        />

        <div className="flex gap-1">
          {CACH_SAP_XEP.map((c) => (
            <button
              key={c.gia_tri}
              type="button"
              onClick={() => setSapXep(c.gia_tri)}
              className="rounded-lg px-3 py-2 text-sm font-medium transition-colors"
              style={{
                background:
                  sapXep === c.gia_tri ? "var(--nen-phu)" : "transparent",
                color:
                  sapXep === c.gia_tri ? "var(--chu)" : "var(--chu-mo)",
              }}
            >
              {c.nhan}
            </button>
          ))}
        </div>
      </div>

      {dangNap ? (
        <p style={{ color: "var(--chu-mo)" }}>Đang mở thư viện…</p>
      ) : dsSach.length === 0 ? (
        <KhungTaiLen onXong={(moi) => setDsSach((t) => [...moi, ...t])} />
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {hienThi.map((sach) => {
              const td = tienDo.get(sach.id);
              const phanTram = Math.round((td?.percent ?? 0) * 100);

              return (
                <li key={sach.id} className="group">
                  <Link href={`/doc/${sach.id}`} className="block">
                    <div
                      className="relative aspect-[2/3] overflow-hidden rounded-lg shadow-sm ring-1"
                      style={{ ["--tw-ring-color" as string]: "var(--vien)" }}
                    >
                      <BiaSach
                        title={sach.title}
                        author={sach.author}
                        cover={sach.cover}
                      />

                      {phanTram > 0 && (
                        <div
                          className="absolute inset-x-0 bottom-0 h-1"
                          style={{ background: "rgba(0,0,0,.25)" }}
                        >
                          <div
                            className="h-full"
                            style={{
                              width: `${phanTram}%`,
                              background: "var(--nhan)",
                            }}
                          />
                        </div>
                      )}
                    </div>

                    <p className="mt-2 line-clamp-2 text-sm font-medium">
                      {sach.title}
                    </p>
                    <p
                      className="line-clamp-1 text-xs"
                      style={{ color: "var(--chu-mo)" }}
                    >
                      {sach.author || sach.format.toUpperCase()}
                      {phanTram > 0 && ` · ${phanTram}%`}
                    </p>
                  </Link>

                  <button
                    type="button"
                    onClick={() => void xoa(sach)}
                    className="mt-1 text-xs opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
                    style={{ color: "var(--chu-mo)" }}
                  >
                    Xoá
                  </button>
                </li>
              );
            })}
          </ul>

          {hienThi.length === 0 && (
            <p style={{ color: "var(--chu-mo)" }}>
              Không có cuốn nào khớp “{tuKhoa}”.
            </p>
          )}

          <div className="mt-10">
            <KhungTaiLen onXong={(moi) => setDsSach((t) => [...moi, ...t])} />
          </div>
        </>
      )}
    </div>
  );
}
