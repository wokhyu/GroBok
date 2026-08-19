"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import { LUOI_SACH, TheSach } from "@/components/chung/TheSach";
import type { GiaSach, MucGiaSach } from "@/lib/db";
import { datGia, locTheoGia, nhanTrangThai } from "@/lib/giaSach";
import { kho } from "@/lib/repo";
import { duongDanSach, taiNhieuSach, type SachHienThi } from "@/lib/sachRef";
import { napDuLieuMau } from "@/lib/seed";

export default function TrangMotGia({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [gia, setGia] = useState<GiaSach | null | undefined>(undefined);
  const [muc, setMuc] = useState<MucGiaSach[]>([]);
  const [sach, setSach] = useState<Map<string, SachHienThi>>(new Map());

  const napLai = useCallback(async () => {
    await napDuLieuMau();
    const [dsGia, dsMuc] = await Promise.all([
      kho.layGiaSach(),
      kho.layMucGiaSach(),
    ]);
    const trongGia = locTheoGia(dsMuc, id);
    setGia(dsGia.find((g) => g.id === id) ?? null);
    setMuc(trongGia);
    setSach(await taiNhieuSach(trongGia.map((m) => m.id)));
  }, [id]);

  useEffect(() => {
    void napLai();
  }, [napLai]);

  async function boKhoiGia(m: MucGiaSach) {
    await kho.luuMucGiaSach(datGia(m, m.id, id, false, Date.now()));
    setMuc((truoc) => truoc.filter((x) => x.id !== m.id));
  }

  if (gia === undefined) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <p style={{ color: "var(--chu-mo)" }}>Đang mở…</p>
      </div>
    );
  }

  if (gia === null) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="mb-2 text-2xl font-bold">Không có giá này</h1>
        <p className="mb-6" style={{ color: "var(--chu-mo)" }}>
          Có thể bạn đã xoá nó rồi.
        </p>
        <Link href="/gia-sach" style={{ color: "var(--nhan)" }}>
          Về giá sách
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link
        href="/gia-sach"
        className="inline-flex min-h-11 items-center text-sm"
        style={{ color: "var(--chu-mo)" }}
      >
        ← Giá sách
      </Link>

      <h1 className="mt-2 mb-1 text-2xl font-bold tracking-tight">
        {gia.bieuTuong} {gia.ten}
      </h1>
      <p className="mb-6" style={{ color: "var(--chu-mo)" }}>
        {muc.length} cuốn
      </p>

      {muc.length === 0 ? (
        <p style={{ color: "var(--chu-mo)" }}>
          Giá này đang trống. Mở trang một cuốn sách rồi chọn giá để xếp vào đây.
        </p>
      ) : (
        <ul className={LUOI_SACH}>
          {muc.map((m) => {
            const s = sach.get(m.id);
            if (!s) return null;
            return (
              <li key={m.id}>
                <TheSach
                  href={duongDanSach(s)}
                  title={s.title}
                  author={s.author}
                  cover={s.cover}
                  phu={nhanTrangThai(m.trangThai)}
                />
                <button
                  type="button"
                  onClick={() => void boKhoiGia(m)}
                  className="mt-1 text-xs"
                  style={{ color: "var(--chu-mo)" }}
                >
                  Bỏ khỏi giá
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
