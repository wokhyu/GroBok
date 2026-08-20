"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/chung/Avatar";
import { BiaSach } from "@/components/chung/BiaSach";
import { Chip } from "@/components/chung/Chip";
import { DaiNgan } from "@/components/chung/DaiNgan";
import { ThanhTienDo } from "@/components/chung/ThanhTienDo";
import { TheGhiChep } from "@/components/chung/TheGhiChep";
import { TieuDeMuc } from "@/components/chung/TieuDeMuc";
import { HeaderApp } from "@/components/khung/HeaderApp";
import { KHUNG_TRANG } from "@/components/khung/khungTrang";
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

  const tiLeNam =
    caiDat.mucTieuNam > 0 ? Math.min(1, soCuonNam / caiDat.mucTieuNam) : 0;

  // Ba ô "sách để đời": ô nào chưa có sách thì là chỗ trống bấm vào để thêm.
  const oDeDoi = useMemo(() => {
    const refs = toi?.sachDeDoi ?? [];
    return [0, 1, 2].map((i) => refs[i]);
  }, [toi]);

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
    <>
      <HeaderApp
        tieuDe="Cá nhân"
        hanhDong={
          <Link
            href="/cai-dat"
            aria-label="Cài đặt"
            className="flex h-11 w-11 items-center justify-center"
          >
            <IconCaiDat />
          </Link>
        }
      />

      <div className={KHUNG_TRANG}>
        <Link
          href="/toi/so-thich"
          className="mt-3 flex min-h-[60px] items-center gap-3 rounded-2xl px-4 py-3"
          style={{ background: "var(--nhan-mo)" }}
        >
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg"
            style={{ background: "var(--nhan)", color: "var(--chu-nhat)" }}
            aria-hidden
          >
            📊
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold">
              Xem phân tích thống kê sở thích
            </span>
            <span className="block text-[13px]" style={{ color: "var(--chu-mo)" }}>
              Thể loại, tác giả và độ dài sách bạn hay chọn
            </span>
          </span>
          <span aria-hidden style={{ color: "var(--nhan)" }}>
            ›
          </span>
        </Link>

        {dangSua ? (
          <form
            onSubmit={luuHoSo}
            className="mt-4 rounded-2xl p-4"
            style={{ background: "var(--nen-phu)" }}
          >
            <input
              value={ten}
              onChange={(e) => setTen(e.target.value)}
              aria-label="Tên hiển thị"
              placeholder="Tên hiển thị"
              className="mb-2 min-h-11 w-full rounded-xl px-3 text-sm outline-none"
              style={{ background: "var(--nen)", color: "var(--chu)" }}
            />
            <textarea
              value={gioiThieu}
              onChange={(e) => setGioiThieu(e.target.value)}
              rows={3}
              aria-label="Giới thiệu"
              placeholder="Một dòng giới thiệu về bạn và sách bạn hay đọc"
              className="w-full resize-y rounded-xl px-3 py-2 text-sm outline-none"
              style={{ background: "var(--nen)", color: "var(--chu)" }}
            />
            <div className="mt-3 flex gap-2">
              <button
                type="submit"
                className="min-h-[44px] rounded-xl px-4 text-sm font-semibold"
                style={{ background: "var(--nhan)", color: "var(--chu-nhat)" }}
              >
                Lưu
              </button>
              <button
                type="button"
                onClick={() => setDangSua(false)}
                className="min-h-[44px] rounded-xl px-4 text-sm font-semibold"
                style={{ background: "var(--nen)", color: "var(--chu)" }}
              >
                Thôi
              </button>
            </div>
          </form>
        ) : (
          <header className="pt-5">
            <div className="flex items-center gap-4">
              <Avatar ten={toi?.ten ?? "Bạn"} co={88} />
              <dl className="grid flex-1 grid-cols-3 text-center">
                {[
                  ["Đã đọc", dem["da-doc"]],
                  ["Người theo dõi", soNguoiTheoDoi],
                  ["Đang theo dõi", soDangTheoDoi],
                ].map(([nhan, so]) => (
                  <div key={nhan}>
                    <dd className="text-[19px] font-bold tabular-nums">{so}</dd>
                    <dt className="text-[12px]" style={{ color: "var(--chu-mo)" }}>
                      {nhan}
                    </dt>
                  </div>
                ))}
              </dl>
            </div>

            <h1 className="mt-3 text-[22px] font-bold tracking-tight">
              {toi?.ten ?? "Bạn"}
            </h1>
            <p className="text-[13px]" style={{ color: "var(--chu-mo)" }}>
              @{TOI}
            </p>
            <p className="mt-2 text-[15px]">
              {toi?.gioiThieu || "Chưa có dòng giới thiệu nào."}
            </p>

            <button
              type="button"
              onClick={() => setDangSua(true)}
              className="mt-3 min-h-[44px] w-full rounded-xl text-sm font-semibold"
              style={{ background: "var(--nen-phu)", color: "var(--chu)" }}
            >
              Sửa hồ sơ
            </button>
          </header>
        )}

        <div className="flex flex-wrap items-center gap-2 py-4">
          {soThich.length === 0 ? (
            <p className="text-[13px]" style={{ color: "var(--chu-mo)" }}>
              Chưa chọn thể loại nào.{" "}
              <Link href="/cai-dat" style={{ color: "var(--nhan)" }}>
                Chọn vài thể loại
              </Link>{" "}
              thì phần gợi ý ở trang khám phá mới bám theo bạn được.
            </p>
          ) : (
            <>
              {soThich.map((t) => (
                <Chip key={t.ma} nhan={`${t.bieuTuong} ${t.nhan}`} co="nho" />
              ))}
              <Link
                href="/cai-dat"
                className="inline-flex min-h-9 items-center text-[13px]"
                style={{ color: "var(--nhan)" }}
              >
                Đổi
              </Link>
            </>
          )}
        </div>

        <DaiNgan />

        <Link
          href="/cai-dat"
          className="flex min-h-[60px] items-center gap-3 py-4"
        >
          <span className="text-2xl" aria-hidden>
            💾
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold">
              Giữ lại dữ liệu đọc
            </span>
            <span className="block text-[13px]" style={{ color: "var(--chu-mo)" }}>
              Mọi thứ đang nằm trong máy này. Xoá trình duyệt là mất; xuất một
              bản sao ở cài đặt.
            </span>
          </span>
          <span aria-hidden style={{ color: "var(--chu-mo)" }}>
            ›
          </span>
        </Link>

        <DaiNgan />

        <section className="py-4" id="sach-de-doi">
          <TieuDeMuc
            tieuDe="Sách để đời"
            moTa="Những cuốn bạn sẽ nhắc tới đầu tiên khi có người hỏi nên đọc gì."
          />
          <ul className="grid grid-cols-3 gap-3">
            {oDeDoi.map((ref, i) => {
              const s = ref ? sach.get(ref) : undefined;

              if (!ref || !s) {
                return (
                  <li key={`trong-${i}`}>
                    <Link
                      href="/kham-pha"
                      className="flex aspect-[3/4] flex-col items-center justify-center gap-1 rounded-2xl text-center"
                      style={{
                        background: "var(--nen-phu)",
                        color: "var(--chu-mo)",
                      }}
                    >
                      <span className="text-2xl" aria-hidden>
                        +
                      </span>
                      <span className="px-2 text-[12px]">Thêm cuốn</span>
                    </Link>
                  </li>
                );
              }

              return (
                <li key={ref}>
                  <Link
                    href={duongDanSach(s)}
                    className="block aspect-[3/4] overflow-hidden rounded-2xl"
                    style={{ boxShadow: "0 2px 8px rgba(15,23,42,.12)" }}
                  >
                    <BiaSach
                      title={s.title}
                      author={s.author}
                      cover={s.cover}
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={() => void boSachDeDoi(ref)}
                    className="mt-1 min-h-9 text-[12px]"
                    style={{ color: "var(--chu-mo)" }}
                  >
                    Bỏ đánh dấu
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <DaiNgan />

        <section className="py-4">
          <TieuDeMuc
            tieuDe={`Mục tiêu năm ${namNay}`}
            phai={
              <Link
                href="/cai-dat"
                className="inline-flex min-h-11 shrink-0 items-center text-[13px]"
                style={{ color: "var(--chu-mo)" }}
              >
                Đổi mục tiêu
              </Link>
            }
          />
          <div className="flex items-baseline justify-between">
            <span className="text-[19px] font-bold tabular-nums">
              {Math.round(tiLeNam * 100)}%
            </span>
            <span className="text-[13px]" style={{ color: "var(--chu-mo)" }}>
              {soCuonNam} / {caiDat.mucTieuNam} cuốn
            </span>
          </div>
          <div className="mt-2">
            <ThanhTienDo tiLe={tiLeNam} day={8} />
          </div>
          <p className="mt-2 text-[13px]" style={{ color: "var(--chu-mo)" }}>
            {soCuonNam >= caiDat.mucTieuNam
              ? "Đủ mục tiêu năm nay rồi. Đặt mức cao hơn ở trang cài đặt nếu muốn."
              : `Còn ${caiDat.mucTieuNam - soCuonNam} cuốn nữa là đủ. Sách chuyển sang “đã đọc” trong năm ${namNay} mới được tính.`}
          </p>
        </section>

        <DaiNgan />

        <section className="py-4">
          <TieuDeMuc
            tieuDe="Thói quen đọc"
            hrefTatCa="/toi/thong-ke"
            nhanTatCa="Thống kê đầy đủ"
          />
          <p className="mb-2">
            <span className="text-[19px] font-bold tabular-nums">{streak}</span>{" "}
            ngày liền ·{" "}
            <span className="tabular-nums">{dinhDangThoiLuong(tongGiay)}</span>{" "}
            tổng cộng
          </p>
          <ul className="flex flex-col gap-1.5">
            {nhanXet.map((n) => (
              <li key={n.ma} className="text-[14px]">
                {n.chu}
              </li>
            ))}
          </ul>
        </section>

        <DaiNgan />

        <section className="py-4">
          <TieuDeMuc tieuDe="Giá sách của bạn" hrefTatCa="/gia-sach" />
          <dl className="grid grid-cols-4 text-center">
            {[
              ["Đang đọc", dem["dang-doc"]],
              ["Đã đọc", dem["da-doc"]],
              ["Muốn đọc", dem["muon-doc"]],
              ["Ghi chép", ghiChep.length],
            ].map(([nhan, so]) => (
              <div key={nhan}>
                <dd className="text-[19px] font-bold tabular-nums">{so}</dd>
                <dt className="text-[12px]" style={{ color: "var(--chu-mo)" }}>
                  {nhan}
                </dt>
              </div>
            ))}
          </dl>
        </section>

        <DaiNgan />

        <section className="py-4">
          <TieuDeMuc
            tieuDe="Ghi chép gần đây"
            hrefTatCa="/toi/ghi-chep"
            nhanTatCa={`${demGhiChep["trich-doan"]} trích đoạn · ${demGhiChep["cam-nhan"]} cảm nhận · ${demGhiChep["mot-dong"]} một dòng`}
          />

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

        <DaiNgan />

        <section className="py-4">
          <TieuDeMuc
            tieuDe="Vài con số khác"
            moTa="Xếp hạng tính trên các thành viên mẫu trong máy này, chưa phải bảng xếp hạng thật."
          />
          <dl className="grid grid-cols-4 text-center">
            {[
              ["Xếp hạng", `${hang.hang}/${hang.tong}`],
              ["Mỗi tháng", `${phutMoiThang} phút`],
              ["Đang chia sẻ", `${soTepChiaSe}`],
              ["Nhóm đã vào", `${soClbDaVao}`],
            ].map(([nhan, gia]) => (
              <div key={nhan}>
                <dd className="text-[17px] font-bold tabular-nums">{gia}</dd>
                <dt className="text-[12px]" style={{ color: "var(--chu-mo)" }}>
                  {nhan}
                </dt>
              </div>
            ))}
          </dl>
        </section>

        <DaiNgan />

        <ul className="flex flex-wrap gap-2 py-4">
          {[
            { href: "/toi/so-thich", nhan: "Phân tích sở thích" },
            { href: "/toi/thong-ke", nhan: "Thống kê đọc" },
            { href: "/gia-sach", nhan: "Giá sách" },
            { href: "/cai-dat", nhan: "Cài đặt" },
          ].map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-semibold"
                style={{ background: "var(--nen-phu)", color: "var(--chu)" }}
              >
                {l.nhan}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function IconCaiDat() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}
