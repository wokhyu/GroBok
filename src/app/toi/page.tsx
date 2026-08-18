"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { TheGhiChep } from "@/components/chung/TheGhiChep";
import { LUOI_SACH, TheSach } from "@/components/chung/TheSach";
import { TOI, type GhiChep, type MucGiaSach, type NguoiDung } from "@/lib/db";
import { demTheoKieu, locGhiChep } from "@/lib/ghiChep";
import { demTheoTrangThai } from "@/lib/giaSach";
import { kho } from "@/lib/repo";
import { duongDanSach, taiNhieuSach, type SachHienThi } from "@/lib/sachRef";
import { napDuLieuMau } from "@/lib/seed";

export default function TrangCaNhan() {
  const [toi, setToi] = useState<NguoiDung | undefined>(undefined);
  const [ghiChep, setGhiChep] = useState<GhiChep[]>([]);
  const [muc, setMuc] = useState<MucGiaSach[]>([]);
  const [sach, setSach] = useState<Map<string, SachHienThi>>(new Map());
  const [dangSua, setDangSua] = useState(false);
  const [ten, setTen] = useState("");
  const [gioiThieu, setGioiThieu] = useState("");

  const napLai = useCallback(async () => {
    // Bản ghi của chính người dùng nằm trong dữ liệu mẫu, nên phải đợi nạp xong
    // mới đọc, nếu không trang hồ sơ sẽ trống trơn ở lần mở app đầu tiên.
    await napDuLieuMau();
    const [nd, gc, mgs] = await Promise.all([
      kho.layNguoiDung(TOI),
      kho.layGhiChep(),
      kho.layMucGiaSach(),
    ]);
    setToi(nd);
    setTen(nd?.ten ?? "");
    setGioiThieu(nd?.gioiThieu ?? "");
    setGhiChep(locGhiChep(gc));
    setMuc(mgs);
    setSach(
      await taiNhieuSach([
        ...(nd?.sachDeDoi ?? []),
        ...gc.map((g) => g.sachRef),
      ]),
    );
  }, []);

  useEffect(() => {
    void napLai();
  }, [napLai]);

  const dem = useMemo(() => demTheoTrangThai(muc), [muc]);
  const demGhiChep = useMemo(() => demTheoKieu(ghiChep), [ghiChep]);

  async function luuHoSo(e: React.FormEvent) {
    e.preventDefault();
    if (!toi) return;
    const moi: NguoiDung = {
      ...toi,
      ten: ten.trim() || "Bạn",
      gioiThieu: gioiThieu.trim(),
    };
    await kho.luuNguoiDung(moi);
    setToi(moi);
    setDangSua(false);
  }

  async function boSachDeDoi(ref: string) {
    if (!toi) return;
    const moi: NguoiDung = {
      ...toi,
      sachDeDoi: toi.sachDeDoi.filter((r) => r !== ref),
    };
    await kho.luuNguoiDung(moi);
    setToi(moi);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {dangSua ? (
        <form
          onSubmit={luuHoSo}
          className="mb-6 rounded-xl border p-4"
          style={{ borderColor: "var(--vien)", background: "var(--nen-noi)" }}
        >
          <input
            value={ten}
            onChange={(e) => setTen(e.target.value)}
            aria-label="Tên hiển thị"
            placeholder="Tên hiển thị"
            className="mb-2 w-full rounded-lg border px-3 py-2 text-sm outline-none"
            style={{
              borderColor: "var(--vien)",
              background: "var(--nen-phu)",
              color: "var(--chu)",
            }}
          />
          <textarea
            value={gioiThieu}
            onChange={(e) => setGioiThieu(e.target.value)}
            rows={3}
            aria-label="Giới thiệu"
            placeholder="Một dòng giới thiệu về bạn và sách bạn hay đọc"
            className="w-full resize-y rounded-lg border px-3 py-2 text-sm outline-none"
            style={{
              borderColor: "var(--vien)",
              background: "var(--nen-phu)",
              color: "var(--chu)",
            }}
          />
          <div className="mt-3 flex gap-2">
            <button
              type="submit"
              className="min-h-[44px] rounded-xl px-4 text-sm font-medium"
              style={{ background: "var(--nhan)", color: "#fff" }}
            >
              Lưu
            </button>
            <button
              type="button"
              onClick={() => setDangSua(false)}
              className="min-h-[44px] rounded-xl border px-4 text-sm"
              style={{ borderColor: "var(--vien)" }}
            >
              Thôi
            </button>
          </div>
        </form>
      ) : (
        <header className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight">
            {toi?.ten ?? "Bạn"}
          </h1>
          <p className="mt-1" style={{ color: "var(--chu-mo)" }}>
            {toi?.gioiThieu || "Chưa có dòng giới thiệu nào."}
          </p>
          <button
            type="button"
            onClick={() => setDangSua(true)}
            className="mt-3 min-h-[44px] rounded-xl border px-4 text-sm"
            style={{ borderColor: "var(--vien)", background: "var(--nen-noi)" }}
          >
            Sửa hồ sơ
          </button>
        </header>
      )}

      <dl className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Đang đọc", dem["dang-doc"]],
          ["Đã đọc", dem["da-doc"]],
          ["Muốn đọc", dem["muon-doc"]],
          ["Ghi chép", ghiChep.length],
        ].map(([nhan, so]) => (
          <div
            key={nhan}
            className="rounded-xl border px-4 py-3"
            style={{ borderColor: "var(--vien)", background: "var(--nen-noi)" }}
          >
            <dt className="text-sm" style={{ color: "var(--chu-mo)" }}>
              {nhan}
            </dt>
            <dd className="text-xl font-semibold tabular-nums">{so}</dd>
          </div>
        ))}
      </dl>

      <section className="mb-8">
        <h2 className="mb-1 text-lg font-semibold">Sách để đời</h2>
        <p className="mb-3 text-sm" style={{ color: "var(--chu-mo)" }}>
          Những cuốn bạn sẽ nhắc tới đầu tiên khi có người hỏi nên đọc gì. Đánh
          dấu ở trang chi tiết của từng cuốn.
        </p>

        {!toi || toi.sachDeDoi.length === 0 ? (
          <p style={{ color: "var(--chu-mo)" }}>
            Chưa có cuốn nào.{" "}
            <Link href="/kham-pha" style={{ color: "var(--nhan)" }}>
              Tìm một cuốn
            </Link>{" "}
            rồi bấm nút đánh dấu sách để đời.
          </p>
        ) : (
          <ul className={LUOI_SACH}>
            {toi.sachDeDoi.map((ref) => {
              const s = sach.get(ref);
              if (!s) return null;
              return (
                <li key={ref}>
                  <TheSach
                    href={duongDanSach(s)}
                    title={s.title}
                    author={s.author}
                    cover={s.cover}
                  />
                  <button
                    type="button"
                    onClick={() => void boSachDeDoi(ref)}
                    className="mt-1 text-xs"
                    style={{ color: "var(--chu-mo)" }}
                  >
                    Bỏ đánh dấu
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mb-8">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold">Ghi chép gần đây</h2>
          <Link
            href="/toi/ghi-chep"
            className="text-sm"
            style={{ color: "var(--nhan)" }}
          >
            Xem tất cả ({demGhiChep["trich-doan"]} trích đoạn ·{" "}
            {demGhiChep["cam-nhan"]} cảm nhận · {demGhiChep["mot-dong"]} một
            dòng)
          </Link>
        </div>

        {ghiChep.length === 0 ? (
          <p style={{ color: "var(--chu-mo)" }}>
            Bạn chưa ghi gì. Mở một cuốn sách rồi viết ở cuối trang.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {ghiChep.slice(0, 3).map((g) => {
              const s = sach.get(g.sachRef);
              return (
                <li key={g.id}>
                  <TheGhiChep
                    tenTacGia={toi?.ten ?? "Bạn"}
                    kieu={g.kieu}
                    noiDung={g.noiDung}
                    createdAt={g.createdAt}
                    thich={g.thich}
                    tenSach={s?.title}
                    hrefSach={s ? duongDanSach(s) : undefined}
                    phuChu={g.riengTu ? "🔒 chỉ mình tôi" : "🌏 công khai"}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <ul className="flex flex-wrap gap-2">
        {[
          { href: "/toi/thong-ke", nhan: "Thống kê đọc" },
          { href: "/gia-sach", nhan: "Giá sách" },
          { href: "/cai-dat", nhan: "Cài đặt" },
        ].map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="inline-block rounded-xl border px-4 py-2 text-sm font-medium"
              style={{
                borderColor: "var(--vien)",
                background: "var(--nen-noi)",
              }}
            >
              {l.nhan}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
