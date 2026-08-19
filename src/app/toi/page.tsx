"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/chung/Avatar";
import { Chip } from "@/components/chung/Chip";
import { TheGhiChep } from "@/components/chung/TheGhiChep";
import { LUOI_SACH, TheSach } from "@/components/chung/TheSach";
import { VongMucTieu } from "@/components/stats/VongMucTieu";
import { THE_LOAI } from "@/data/theLoai";
import { useSettings } from "@/hooks/useSettings";
import {
  TOI,
  type Book,
  type CauLacBo,
  type GhiChep,
  type MucGiaSach,
  type NguoiDung,
  type ReadingSession,
} from "@/lib/db";
import { demTheoKieu, locGhiChep } from "@/lib/ghiChep";
import { demTheoTrangThai } from "@/lib/giaSach";
import {
  soCuonDaDocTrongNam,
  trungBinhPhutMoiThang,
  xepHangDoc,
} from "@/lib/hoSo";
import { nhanXetThoiQuen } from "@/lib/nhanXetThoiQuen";
import { kho } from "@/lib/repo";
import { duongDanSach, taiNhieuSach, type SachHienThi } from "@/lib/sachRef";
import { napDuLieuMau } from "@/lib/seed";
import { dinhDangThoiLuong, gopTheoNgay, tinhStreak } from "@/lib/stats";

export default function TrangCaNhan() {
  const { caiDat } = useSettings();
  const [toi, setToi] = useState<NguoiDung | undefined>(undefined);
  const [ghiChep, setGhiChep] = useState<GhiChep[]>([]);
  const [muc, setMuc] = useState<MucGiaSach[]>([]);
  const [sach, setSach] = useState<Map<string, SachHienThi>>(new Map());
  const [phien, setPhien] = useState<ReadingSession[]>([]);
  const [soNguoiTheoDoi, setSoNguoiTheoDoi] = useState(0);
  const [soDangTheoDoi, setSoDangTheoDoi] = useState(0);
  const [nguoi, setNguoi] = useState<NguoiDung[]>([]);
  const [clb, setClb] = useState<CauLacBo[]>([]);
  const [tep, setTep] = useState<Book[]>([]);
  const [dangSua, setDangSua] = useState(false);
  const [ten, setTen] = useState("");
  const [gioiThieu, setGioiThieu] = useState("");

  const napLai = useCallback(async () => {
    // Bản ghi của chính người dùng nằm trong dữ liệu mẫu, nên phải đợi nạp xong
    // mới đọc, nếu không trang hồ sơ sẽ trống trơn ở lần mở app đầu tiên.
    await napDuLieuMau();
    const [nd, gc, mgs, pd, nguoiTheoDoi, dangTheoDoi, tatCaNguoi, ds, sachTep] =
      await Promise.all([
        kho.layNguoiDung(TOI),
        kho.layGhiChep(),
        kho.layMucGiaSach(),
        kho.layPhienDoc(),
        kho.layNguoiTheoDoi(TOI),
        kho.layDangTheoDoi(TOI),
        kho.layTatCaNguoiDung(),
        kho.layCauLacBo(),
        kho.layDanhSachSach(),
      ]);
    setToi(nd);
    setPhien(pd);
    setNguoi(tatCaNguoi);
    setClb(ds);
    setTep(sachTep);
    setSoNguoiTheoDoi(nguoiTheoDoi.length);
    setSoDangTheoDoi(dangTheoDoi.length);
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
  const theoNgay = useMemo(() => gopTheoNgay(phien), [phien]);
  const streak = useMemo(() => tinhStreak(theoNgay), [theoNgay]);
  const tongGiay = useMemo(
    () => phien.reduce((t, p) => t + p.seconds, 0),
    [phien],
  );
  const nhanXet = useMemo(
    () =>
      nhanXetThoiQuen({
        theoNgay,
        phien,
        mucTieuPhut: caiDat.dailyGoalMinutes,
      }),
    [theoNgay, phien, caiDat.dailyGoalMinutes],
  );

  const namNay = new Date().getFullYear();
  const soCuonNam = useMemo(
    () => soCuonDaDocTrongNam(muc, namNay),
    [muc, namNay],
  );
  const hang = useMemo(
    () => xepHangDoc(nguoi, dem["da-doc"]),
    [nguoi, dem],
  );
  const phutMoiThang = useMemo(() => trungBinhPhutMoiThang(phien), [phien]);
  const soTepChiaSe = useMemo(() => tep.filter((t) => t.chiaSeNhom).length, [tep]);
  const soClbDaVao = useMemo(() => clb.filter((c) => c.daThamGia).length, [clb]);
  const soThich = useMemo(
    () => THE_LOAI.filter((t) => caiDat.interests.includes(t.ma)),
    [caiDat.interests],
  );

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
          <div className="flex items-center gap-4">
            <Avatar ten={toi?.ten ?? "Bạn"} co={64} />
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight">
                {toi?.ten ?? "Bạn"}
              </h1>
              <p className="mt-1 text-sm" style={{ color: "var(--chu-mo)" }}>
                {soNguoiTheoDoi} người theo dõi · đang theo dõi{" "}
                {soDangTheoDoi} người
              </p>
            </div>
          </div>
          <p className="mt-3" style={{ color: "var(--chu-mo)" }}>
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

      <Link
        href="/toi/so-thich"
        className="mb-6 flex min-h-[44px] items-center justify-between rounded-xl border px-4 py-3"
        style={{ borderColor: "var(--vien)", background: "var(--nen-noi)" }}
      >
        <span>
          <span className="font-medium">Phân tích thống kê sở thích</span>
          <span className="block text-sm" style={{ color: "var(--chu-mo)" }}>
            Thể loại, tác giả và độ dài sách bạn hay chọn
          </span>
        </span>
        <span aria-hidden style={{ color: "var(--nhan)" }}>
          ›
        </span>
      </Link>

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
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold">Thể loại quan tâm</h2>
          <Link
            href="/cai-dat"
            className="inline-flex min-h-11 items-center text-sm"
            style={{ color: "var(--nhan)" }}
          >
            {soThich.length ? "Đổi" : "Chọn thể loại"}
          </Link>
        </div>
        {soThich.length === 0 ? (
          <p style={{ color: "var(--chu-mo)" }}>
            Chưa chọn thể loại nào. Chọn vài thể loại thì phần gợi ý ở trang
            khám phá mới bám theo bạn được.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {soThich.map((t) => (
              <Chip key={t.ma} nhan={`${t.bieuTuong} ${t.nhan}`} chon />
            ))}
          </div>
        )}
      </section>

      <section className="mb-8">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold">Mục tiêu năm {namNay}</h2>
          <Link
            href="/cai-dat"
            className="inline-flex min-h-11 items-center text-sm"
            style={{ color: "var(--nhan)" }}
          >
            Đổi mục tiêu
          </Link>
        </div>
        <div
          className="flex items-center gap-4 rounded-xl border p-4"
          style={{ borderColor: "var(--vien)", background: "var(--nen-noi)" }}
        >
          <VongMucTieu
            tiLe={
              caiDat.mucTieuNam > 0
                ? Math.min(1, soCuonNam / caiDat.mucTieuNam)
                : 0
            }
            nhan="Đọc xong"
            phu={`${soCuonNam} / ${caiDat.mucTieuNam} cuốn`}
          />
          <p className="text-sm" style={{ color: "var(--chu-mo)" }}>
            {soCuonNam >= caiDat.mucTieuNam
              ? "Đủ mục tiêu năm nay rồi. Đặt mức cao hơn ở trang cài đặt nếu muốn."
              : `Còn ${caiDat.mucTieuNam - soCuonNam} cuốn nữa là đủ. Sách chuyển sang “đã đọc” trong năm ${namNay} mới được tính.`}
          </p>
        </div>
      </section>

      <section className="mb-8">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold">Thói quen đọc</h2>
          <Link
            href="/toi/thong-ke"
            className="inline-flex min-h-11 items-center text-sm"
            style={{ color: "var(--nhan)" }}
          >
            Xem thống kê đầy đủ
          </Link>
        </div>

        <div
          className="rounded-xl border p-4"
          style={{ borderColor: "var(--vien)", background: "var(--nen-noi)" }}
        >
          <p className="mb-3">
            <span className="text-xl font-semibold tabular-nums">{streak}</span>{" "}
            ngày liền ·{" "}
            <span className="tabular-nums">
              {dinhDangThoiLuong(tongGiay)}
            </span>{" "}
            tổng cộng
          </p>
          <ul className="flex flex-col gap-2">
            {nhanXet.map((n) => (
              <li key={n.ma} className="text-sm">
                {n.chu}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-1 text-lg font-semibold">Sách để đời</h2>
        <p className="mb-3 text-sm" style={{ color: "var(--chu-mo)" }}>
          Những cuốn bạn sẽ nhắc tới đầu tiên khi có người hỏi nên đọc gì. Đánh
          dấu ở trang chi tiết của từng cuốn.
        </p>

        <ul className={LUOI_SACH}>
          {(toi?.sachDeDoi ?? []).map((ref) => {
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

          {/* Ô trống cuối hàng: chỗ đứng cho cuốn tiếp theo, cũng là lối vào
              trang khám phá khi giá còn trắng. */}
          <li>
            <Link
              href="/kham-pha"
              className="flex aspect-[2/3] flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-center"
              style={{ borderColor: "var(--vien)", color: "var(--chu-mo)" }}
            >
              <span className="text-2xl" aria-hidden>
                +
              </span>
              <span className="px-2 text-xs">Thêm cuốn để đời</span>
            </Link>
          </li>
        </ul>
      </section>

      <section className="mb-8">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold">Ghi chép gần đây</h2>
          <Link
            href="/toi/ghi-chep"
            className="inline-flex min-h-11 items-center text-sm"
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

      <section className="mb-8">
        <h2 className="mb-1 text-lg font-semibold">Vài con số khác</h2>
        <p className="mb-3 text-sm" style={{ color: "var(--chu-mo)" }}>
          Xếp hạng tính trên các thành viên mẫu trong máy này, chưa phải bảng
          xếp hạng thật.
        </p>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Xếp hạng đọc", `${hang.hang}/${hang.tong}`],
            ["Mỗi tháng", `${phutMoiThang} phút`],
            ["File đang chia sẻ", `${soTepChiaSe}`],
            ["Nhóm đã vào", `${soClbDaVao}`],
          ].map(([nhan, gia]) => (
            <div
              key={nhan}
              className="rounded-xl border px-4 py-3"
              style={{
                borderColor: "var(--vien)",
                background: "var(--nen-noi)",
              }}
            >
              <dt className="text-sm" style={{ color: "var(--chu-mo)" }}>
                {nhan}
              </dt>
              <dd className="text-xl font-semibold tabular-nums">{gia}</dd>
            </div>
          ))}
        </dl>
      </section>

      <ul className="flex flex-wrap gap-2">
        {[
          { href: "/toi/so-thich", nhan: "Phân tích sở thích" },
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
