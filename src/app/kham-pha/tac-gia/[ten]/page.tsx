"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
import { LUOI_SACH, TheSach } from "@/components/chung/TheSach";
import { THE_LOAI } from "@/data/theLoai";
import type { SachDanhMuc } from "@/lib/db";
import { kho } from "@/lib/repo";
import { napDuLieuMau } from "@/lib/seed";
import { sachCuaTacGia } from "@/lib/timKiem";

export default function TrangTacGia({
  params,
}: {
  params: Promise<{ ten: string }>;
}) {
  const { ten } = use(params);
  const tenNorm = decodeURIComponent(ten);

  const [danhMuc, setDanhMuc] = useState<SachDanhMuc[] | null>(null);

  useEffect(() => {
    let huy = false;
    napDuLieuMau()
      .then(() => kho.layDanhMuc())
      .then((ds) => {
        if (!huy) setDanhMuc(ds);
      });
    return () => {
      huy = true;
    };
  }, []);

  const sach = useMemo(
    () => (danhMuc ? sachCuaTacGia(danhMuc, tenNorm) : []),
    [danhMuc, tenNorm],
  );

  // Tên hiển thị lấy từ chính cuốn đầu tiên, để trang hiện tên có dấu thay vì
  // chuỗi đã bỏ dấu trên đường dẫn.
  const tenHienThi = sach[0]?.author ?? tenNorm;

  const theLoai = useMemo(() => {
    const dem = new Map<string, number>();
    for (const s of sach) {
      for (const t of s.theLoai) dem.set(t, (dem.get(t) ?? 0) + 1);
    }
    return [...dem.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([ma]) => THE_LOAI.find((t) => t.ma === ma)?.nhan ?? ma);
  }, [sach]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link
        href="/kham-pha"
        className="inline-flex min-h-11 items-center text-sm"
        style={{ color: "var(--nhan)" }}
      >
        ← Khám phá
      </Link>

      {danhMuc === null ? (
        <p className="mt-4" style={{ color: "var(--chu-mo)" }}>
          Đang mở…
        </p>
      ) : sach.length === 0 ? (
        <>
          <h1 className="mt-3 mb-2 text-2xl font-bold tracking-tight">
            {tenHienThi}
          </h1>
          <p style={{ color: "var(--chu-mo)" }}>
            Danh mục chưa có cuốn nào của tác giả này.
          </p>
        </>
      ) : (
        <>
          <h1 className="mt-3 mb-1 text-2xl font-bold tracking-tight">
            {tenHienThi}
          </h1>
          <p className="mb-6 text-sm" style={{ color: "var(--chu-mo)" }}>
            {sach.length} cuốn trong danh mục
            {theLoai.length > 0 ? ` · ${theLoai.slice(0, 3).join(", ")}` : ""}
          </p>
          <ul className={LUOI_SACH}>
            {sach.map((s) => (
              <li key={s.id}>
                <TheSach
                  href={`/sach/${s.id}`}
                  title={s.title}
                  author={s.author}
                  phu={`${s.nam ? `${s.nam} · ` : ""}${(s.diemTb ?? 0).toFixed(1)}★`}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
