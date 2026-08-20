"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LUOI_SACH, TheSach } from "@/components/chung/TheSach";
import type { GiaSach, MucGiaSach, TrangThaiDoc } from "@/lib/db";
import { demTheoTrangThai, nhanTrangThai, TRANG_THAI } from "@/lib/giaSach";
import { kho } from "@/lib/repo";
import { duongDanSach, taiNhieuSach, type SachHienThi } from "@/lib/sachRef";
import { napDuLieuMau } from "@/lib/seed";

export default function TrangGiaSach() {
  const [muc, setMuc] = useState<MucGiaSach[]>([]);
  const [gia, setGia] = useState<GiaSach[]>([]);
  const [sach, setSach] = useState<Map<string, SachHienThi>>(new Map());
  const [dangXem, setDangXem] = useState<TrangThaiDoc>("dang-doc");
  const [dangNap, setDangNap] = useState(true);

  const [tenGiaMoi, setTenGiaMoi] = useState("");
  const [bieuTuongMoi, setBieuTuongMoi] = useState("📚");
  const oTenGia = useRef<HTMLInputElement>(null);

  // Nút tạo nội dung dẫn tới `/gia-sach?tao=1`; đưa thẳng người dùng xuống ô
  // đặt tên thay vì bắt họ tự cuộn tìm. Đọc từ `location` chứ không dùng
  // `useSearchParams` để trang này khỏi cần bọc thêm một lớp Suspense.
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("tao")) return;
    oTenGia.current?.scrollIntoView({ block: "center" });
    oTenGia.current?.focus();
  }, []);

  const napLai = useCallback(async () => {
    // Sách trong giá có thể trỏ tới danh mục dựng sẵn, nên phải đợi dữ liệu mẫu
    // nạp xong mới đọc, nếu không tên sách sẽ trống ở lần mở app đầu tiên.
    await napDuLieuMau();
    const [ds, dsGia] = await Promise.all([
      kho.layMucGiaSach(),
      kho.layGiaSach(),
    ]);
    // Một lượt truy vấn gộp cho cả giá sách, thay vì mỗi cuốn một lượt.
    const banSach = await taiNhieuSach(ds.map((m) => m.id));
    setMuc(ds);
    setGia(dsGia);
    setSach(banSach);
    setDangNap(false);
  }, []);

  useEffect(() => {
    void napLai();
  }, [napLai]);

  const dem = useMemo(() => demTheoTrangThai(muc), [muc]);
  const demTheoGia = useMemo(() => {
    const d = new Map<string, number>();
    for (const m of muc) {
      for (const g of m.giaIds) d.set(g, (d.get(g) ?? 0) + 1);
    }
    return d;
  }, [muc]);

  const dangHien = useMemo(
    () => muc.filter((m) => m.trangThai === dangXem),
    [muc, dangXem],
  );

  async function taoGia(e: React.FormEvent) {
    e.preventDefault();
    const ten = tenGiaMoi.trim();
    if (!ten) return;
    await kho.themGiaSach({
      id: crypto.randomUUID(),
      ten,
      bieuTuong: bieuTuongMoi.trim() || "📚",
      createdAt: Date.now(),
    });
    setTenGiaMoi("");
    setBieuTuongMoi("📚");
    await napLai();
  }

  async function xoaGia(g: GiaSach) {
    const chac = window.confirm(
      `Xoá giá "${g.ten}"? Sách trong giá vẫn ở lại giá sách, chỉ mất cách xếp này.`,
    );
    if (!chac) return;
    await kho.xoaGiaSach(g.id);
    await napLai();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold tracking-tight">Giá sách</h1>

      <div className="mb-6 flex flex-wrap gap-2">
        {TRANG_THAI.map((t) => (
          <button
            key={t.ma}
            type="button"
            onClick={() => setDangXem(t.ma)}
            aria-pressed={dangXem === t.ma}
            className="min-h-[44px] rounded-xl border px-4 text-sm font-medium"
            style={{
              borderColor: dangXem === t.ma ? "var(--nhan)" : "var(--vien)",
              background:
                dangXem === t.ma ? "var(--nhan-mo)" : "var(--nen-noi)",
            }}
          >
            {t.bieuTuong} {t.nhan} · {dem[t.ma]}
          </button>
        ))}
      </div>

      {dangNap ? (
        <p style={{ color: "var(--chu-mo)" }}>Đang mở giá sách…</p>
      ) : dangHien.length === 0 ? (
        <p className="mb-10" style={{ color: "var(--chu-mo)" }}>
          Chưa có cuốn nào ở mục {nhanTrangThai(dangXem).toLowerCase()}.{" "}
          <Link href="/kham-pha" style={{ color: "var(--nhan)" }}>
            Tìm sách trong danh mục
          </Link>{" "}
          hoặc{" "}
          <Link href="/thu-vien" style={{ color: "var(--nhan)" }}>
            tải file của bạn lên
          </Link>
          .
        </p>
      ) : (
        <ul className={`${LUOI_SACH} mb-10`}>
          {dangHien.map((m) => {
            const s = sach.get(m.id);
            if (!s) return null;
            return (
              <li key={m.id}>
                <TheSach
                  href={duongDanSach(s)}
                  title={s.title}
                  author={s.author}
                  cover={s.cover}
                  phu={m.diem ? `${"★".repeat(m.diem)}` : s.author}
                  huyHieu={s.moDuoc ? "Có file" : undefined}
                />
              </li>
            );
          })}
        </ul>
      )}

      <section>
        <h2 className="mb-1 text-lg font-semibold">Giá tự tạo</h2>
        <p className="mb-3 text-sm" style={{ color: "var(--chu-mo)" }}>
          Ngoài ba trạng thái trên, bạn tự đặt bao nhiêu giá cũng được: “Đọc lại
          hằng năm”, “Mượn của bạn”, “Đọc cùng con”…
        </p>

        {gia.length > 0 && (
          <ul className="mb-4 flex flex-col gap-2">
            {gia.map((g) => (
              <li
                key={g.id}
                className="flex items-center justify-between rounded-xl border px-4 py-3"
                style={{
                  borderColor: "var(--vien)",
                  background: "var(--nen-noi)",
                }}
              >
                <Link href={`/gia-sach/${g.id}`} className="min-h-[24px]">
                  <span className="font-medium">
                    {g.bieuTuong} {g.ten}
                  </span>
                  <span className="ml-2 text-sm" style={{ color: "var(--chu-mo)" }}>
                    {demTheoGia.get(g.id) ?? 0} cuốn
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => void xoaGia(g)}
                  className="text-sm"
                  style={{ color: "var(--chu-mo)" }}
                >
                  Xoá
                </button>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={taoGia} className="flex flex-wrap gap-2">
          <input
            value={bieuTuongMoi}
            onChange={(e) => setBieuTuongMoi(e.target.value)}
            maxLength={2}
            aria-label="Biểu tượng của giá"
            className="w-14 rounded-lg border px-3 py-2 text-center text-sm outline-none"
            style={{
              borderColor: "var(--vien)",
              background: "var(--nen-phu)",
              color: "var(--chu)",
            }}
          />
          <input
            ref={oTenGia}
            value={tenGiaMoi}
            onChange={(e) => setTenGiaMoi(e.target.value)}
            placeholder="Tên giá mới"
            className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm outline-none"
            style={{
              borderColor: "var(--vien)",
              background: "var(--nen-phu)",
              color: "var(--chu)",
            }}
          />
          <button
            type="submit"
            className="min-h-[44px] rounded-xl px-4 text-sm font-medium"
            style={{ background: "var(--nhan)", color: "var(--chu-nhat)" }}
          >
            Tạo giá
          </button>
        </form>
      </section>
    </div>
  );
}
