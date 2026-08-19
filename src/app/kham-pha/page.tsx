"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/chung/Avatar";
import { Chip } from "@/components/chung/Chip";
import { HangNgang } from "@/components/chung/HangNgang";
import { LUOI_SACH, TheSach } from "@/components/chung/TheSach";
import { TAM_TRANG, THE_LOAI } from "@/data/theLoai";
import type { NguoiDung, SachDanhMuc } from "@/lib/db";
import { bangXepHang, goiYSach } from "@/lib/goiY";
import { kho } from "@/lib/repo";
import { napDuLieuMau } from "@/lib/seed";
import { ngayDiaPhuong } from "@/lib/stats";
import { gomTheoTacGia, timTatCa } from "@/lib/timKiem";
import { useSettings } from "@/hooks/useSettings";

/** Thể loại rút gọn cho `timTatCa`, khỏi kéo theo biểu tượng và mô tả. */
const THE_LOAI_GON = THE_LOAI.map((t) => ({ ma: t.ma, nhan: t.nhan }));

export default function TrangKhamPha() {
  const { caiDat } = useSettings();
  const [danhMuc, setDanhMuc] = useState<SachDanhMuc[]>([]);
  const [nguoi, setNguoi] = useState<NguoiDung[]>([]);
  const [daDoc, setDaDoc] = useState<string[]>([]);
  const [tuKhoa, setTuKhoa] = useState("");
  const [theLoai, setTheLoai] = useState<string | null>(null);

  useEffect(() => {
    let huy = false;
    // Lần đầu mở app, dữ liệu mẫu đang được nạp song song với lần render này.
    // Không chờ nạp xong thì danh mục đọc ra rỗng và trang đứng im ở đó.
    napDuLieuMau()
      .then(() =>
        Promise.all([
          kho.layDanhMuc(),
          kho.layMucGiaSach(),
          kho.layTatCaNguoiDung(),
        ]),
      )
      .then(([ds, muc, nd]) => {
        if (huy) return;
        setDanhMuc(ds);
        setNguoi(nd);
        setDaDoc(
          muc
            .filter((m) => m.trangThai === "da-doc")
            .map((m) => m.id.replace(/^dm:/, "")),
        );
      });
    return () => {
      huy = true;
    };
  }, []);

  const chu = tuKhoa.trim();

  // Toàn bộ danh mục đã nằm sẵn trong bộ nhớ nên tìm ngay tại chỗ, không phải
  // hỏi lại IndexedDB sau mỗi phím gõ.
  const ketQua = useMemo(
    () => timTatCa(chu, { sach: danhMuc, nguoi, theLoai: THE_LOAI_GON }),
    [chu, danhMuc, nguoi],
  );

  const sachTimDuoc = useMemo(
    () =>
      theLoai
        ? ketQua.sach.filter((s) => s.theLoai.includes(theLoai))
        : ketQua.sach,
    [ketQua.sach, theLoai],
  );

  /** Chỉ chọn thể loại, chưa gõ chữ nào: lọc thẳng danh mục. */
  const locTheoTheLoai = useMemo(
    () => (theLoai ? danhMuc.filter((s) => s.theLoai.includes(theLoai)) : []),
    [danhMuc, theLoai],
  );

  const tacGia = useMemo(() => gomTheoTacGia(danhMuc).slice(0, 12), [danhMuc]);

  const keSach = useMemo(
    () =>
      nguoi
        .filter((n) => !n.laToi && (n.daDoc?.length ?? 0) > 0)
        .sort((a, b) => (b.daDoc?.length ?? 0) - (a.daDoc?.length ?? 0))
        .slice(0, 8),
    [nguoi],
  );

  const goiY = useMemo(
    () =>
      goiYSach(
        danhMuc,
        { soThich: caiDat.interests, daDoc, ngay: ngayDiaPhuong() },
        10,
      ),
    [danhMuc, caiDat.interests, daDoc],
  );

  const xepHang = useMemo(() => bangXepHang(danhMuc, 10), [danhMuc]);

  const nhanTheLoai = THE_LOAI.find((t) => t.ma === theLoai)?.nhan;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold tracking-tight">Khám phá</h1>

      <input
        type="search"
        value={tuKhoa}
        onChange={(e) => setTuKhoa(e.target.value)}
        placeholder="Tìm sách, tác giả, thể loại hay thành viên — gõ không dấu cũng được"
        className="mb-4 w-full min-h-11 rounded-lg border px-3 py-2 text-sm outline-none"
        style={{
          borderColor: "var(--vien)",
          background: "var(--nen-phu)",
          color: "var(--chu)",
        }}
      />

      <div className="-mx-4 mb-8 overflow-x-auto px-4">
        <div className="flex gap-2 pb-1">
          {THE_LOAI.map((t) => (
            <Chip
              key={t.ma}
              nhan={`${t.bieuTuong} ${t.nhan}`}
              chon={theLoai === t.ma}
              onClick={() => setTheLoai(theLoai === t.ma ? null : t.ma)}
            />
          ))}
        </div>
      </div>

      {chu ? (
        <div className="flex flex-col gap-8">
          {ketQua.tong === 0 && (
            <p style={{ color: "var(--chu-mo)" }}>
              Không có gì khớp với “{chu}”. Thử gõ tên tác giả hoặc bớt chữ đi.
            </p>
          )}

          {sachTimDuoc.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-semibold">
                Sách ({sachTimDuoc.length})
                {nhanTheLoai ? ` trong ${nhanTheLoai}` : ""}
              </h2>
              <LuoiDanhMuc sach={sachTimDuoc} />
            </section>
          )}

          {ketQua.tacGia.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-semibold">
                Tác giả ({ketQua.tacGia.length})
              </h2>
              <ul className="flex flex-col gap-2">
                {ketQua.tacGia.map((t) => (
                  <li key={t.tenNorm}>
                    <Link
                      href={`/kham-pha/tac-gia/${encodeURIComponent(t.tenNorm)}`}
                      className="flex min-h-[44px] items-center justify-between rounded-xl border px-3"
                      style={{
                        borderColor: "var(--vien)",
                        background: "var(--nen-noi)",
                      }}
                    >
                      <span className="font-medium">{t.ten}</span>
                      <span className="text-sm" style={{ color: "var(--chu-mo)" }}>
                        {t.soCuon} cuốn
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {ketQua.theLoai.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-semibold">Thể loại</h2>
              <div className="flex flex-wrap gap-2">
                {ketQua.theLoai.map((t) => (
                  <Chip
                    key={t.ma}
                    nhan={t.nhan}
                    chon={theLoai === t.ma}
                    onClick={() => setTheLoai(theLoai === t.ma ? null : t.ma)}
                  />
                ))}
              </div>
            </section>
          )}

          {ketQua.nguoi.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-semibold">
                Thành viên ({ketQua.nguoi.length})
              </h2>
              <ul className="flex flex-col gap-2">
                {ketQua.nguoi.map((n) => (
                  <li key={n.id}>
                    <Link
                      href={`/nguoi-dung/${n.id}`}
                      className="flex min-h-[44px] items-center gap-3 rounded-xl border px-3 py-2"
                      style={{
                        borderColor: "var(--vien)",
                        background: "var(--nen-noi)",
                      }}
                    >
                      <Avatar ten={n.ten} co={36} />
                      <span>
                        <span className="font-medium">{n.ten}</span>
                        <span
                          className="block text-sm"
                          style={{ color: "var(--chu-mo)" }}
                        >
                          {n.daDoc?.length ?? 0} cuốn đã đọc
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      ) : theLoai ? (
        <section>
          <h2 className="mb-3 text-lg font-semibold">
            {locTheoTheLoai.length} cuốn trong {nhanTheLoai}
          </h2>
          {locTheoTheLoai.length === 0 ? (
            <p style={{ color: "var(--chu-mo)" }}>
              Danh mục chưa có cuốn nào ở thể loại này.
            </p>
          ) : (
            <LuoiDanhMuc sach={locTheoTheLoai} />
          )}
        </section>
      ) : (
        <>
          <section className="mb-10">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-lg font-semibold">Gợi ý cho bạn</h2>
              <Link
                href="/cai-dat"
                className="inline-flex min-h-11 items-center text-sm"
                style={{ color: "var(--chu-mo)" }}
              >
                {caiDat.interests.length
                  ? "Đổi sở thích"
                  : "Chọn thể loại quan tâm"}
              </Link>
            </div>
            <LuoiDanhMuc sach={goiY} />
          </section>

          <section className="mb-10">
            <h2 className="mb-1 text-lg font-semibold">Đang thấy thế nào?</h2>
            <p className="mb-3 text-sm" style={{ color: "var(--chu-mo)" }}>
              Chọn một tâm trạng, GroBok tìm sách hợp lúc này.
            </p>
            <div className="flex flex-wrap gap-2">
              {TAM_TRANG.map((t) => (
                <Link
                  key={t.ma}
                  href={`/kham-pha/tam-trang?m=${t.ma}`}
                  className="inline-flex min-h-11 items-center"
                >
                  <Chip nhan={`${t.bieuTuong} ${t.nhan}`} />
                </Link>
              ))}
            </div>
          </section>

          {tacGia.length > 0 && (
            <section className="mb-10">
              <h2 className="mb-1 text-lg font-semibold">Theo tác giả</h2>
              <p className="mb-3 text-sm" style={{ color: "var(--chu-mo)" }}>
                Người có nhiều cuốn nhất trong danh mục xếp trước.
              </p>
              <div className="flex flex-wrap gap-2">
                {tacGia.map((t) => (
                  <Link
                    key={t.tenNorm}
                    href={`/kham-pha/tac-gia/${encodeURIComponent(t.tenNorm)}`}
                    className="inline-flex min-h-11 items-center"
                  >
                    <Chip nhan={`${t.ten} (${t.soCuon})`} />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {keSach.length > 0 && (
            <HangNgang
              tieuDe="Giá sách đang được xem nhiều"
              moTa="Thành viên mẫu và số sách họ đã đọc; bấm vào để xem giá sách của họ."
            >
              {keSach.map((n) => (
                <li key={n.id} className="w-40 shrink-0 snap-start">
                  <Link
                    href={`/nguoi-dung/${n.id}`}
                    className="flex h-full flex-col items-center gap-2 rounded-xl border p-3 text-center"
                    style={{
                      borderColor: "var(--vien)",
                      background: "var(--nen-noi)",
                    }}
                  >
                    <Avatar ten={n.ten} co={48} />
                    <span className="font-medium">{n.ten}</span>
                    <span className="text-xs" style={{ color: "var(--chu-mo)" }}>
                      {n.daDoc?.length ?? 0} cuốn đã đọc
                    </span>
                  </Link>
                </li>
              ))}
            </HangNgang>
          )}

          <section>
            <h2 className="mb-3 text-lg font-semibold">Nhiều người đọc</h2>
            <LuoiDanhMuc sach={xepHang} />
          </section>
        </>
      )}
    </div>
  );
}

function LuoiDanhMuc({ sach }: { sach: SachDanhMuc[] }) {
  return (
    <ul className={LUOI_SACH}>
      {sach.map((s) => (
        <li key={s.id}>
          <TheSach
            href={`/sach/${s.id}`}
            title={s.title}
            author={s.author}
            phu={`${s.author} · ${(s.diemTb ?? 0).toFixed(1)}★`}
          />
        </li>
      ))}
    </ul>
  );
}
