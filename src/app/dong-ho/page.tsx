"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { MucGiaSach } from "@/lib/db";
import {
  daXong,
  dinhDangDongHo,
  giayConLai,
  giayDaChay,
  KHONG_CHON_SACH,
  MOC_PHUT,
  phienTuDongHo,
  tiLeXong,
} from "@/lib/dongHo";
import { kho } from "@/lib/repo";
import { taiNhieuSach, type SachHienThi } from "@/lib/sachRef";
import { napDuLieuMau } from "@/lib/seed";
import { dinhDangThoiLuong, ngayDiaPhuong } from "@/lib/stats";
import { sapXepDangDoc } from "@/lib/trangChu";

export default function TrangDongHo() {
  const [phut, setPhut] = useState(25);
  const [daTichLuy, setDaTichLuy] = useState(0);
  const [mocBatDau, setMocBatDau] = useState<number | null>(null);
  const [nhip, setNhip] = useState(0);
  const [ketQua, setKetQua] = useState<number | null>(null);

  const [dangDoc, setDangDoc] = useState<MucGiaSach[]>([]);
  const [sach, setSach] = useState<Map<string, SachHienThi>>(new Map());
  const [sachChon, setSachChon] = useState<string>("");

  const batDauPhien = useRef<number>(Date.now());
  const daGhi = useRef(false);

  useEffect(() => {
    let huy = false;
    // Danh sách chọn sách lấy từ giá sách, nên phải đợi dữ liệu mẫu nạp xong.
    napDuLieuMau()
      .then(() => kho.layMucGiaSach())
      .then(async (ds) => {
        if (huy) return;
        const dang = sapXepDangDoc(ds, 20);
        setDangDoc(dang);
        setSach(await taiNhieuSach(dang.map((m) => m.id)));
        setSachChon((truoc) => truoc || (dang[0]?.id ?? ""));
      });
    return () => {
      huy = true;
    };
  }, []);

  const tongGiay = phut * 60;
  const daChay = giayDaChay(daTichLuy, mocBatDau, Date.now() + nhip * 0);
  const conLai = giayConLai(tongGiay, daChay);
  const tiLe = tiLeXong(tongGiay, daChay);

  /** Ghi phiên đọc rồi dọn đồng hồ về trạng thái nghỉ. */
  const chotSo = useCallback(
    async (giay: number) => {
      if (daGhi.current) return;
      daGhi.current = true;
      const phien = phienTuDongHo({
        bookId: sachChon || KHONG_CHON_SACH,
        batDauLuc: batDauPhien.current,
        giayDaDoc: giay,
        ngay: ngayDiaPhuong(),
      });
      if (phien) await kho.ghiPhienDoc(phien);
      setKetQua(Math.round(giay));
    },
    [sachChon],
  );

  // Nhịp một giây: chỉ để ép vẽ lại, mọi phép tính đều dựa vào mốc thời gian
  // thật nên tab bị treo hay ngủ đông cũng không làm đồng hồ chạy sai.
  useEffect(() => {
    if (mocBatDau === null) return;
    const id = setInterval(() => setNhip((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [mocBatDau]);

  useEffect(() => {
    if (mocBatDau === null) return;
    const chay = giayDaChay(daTichLuy, mocBatDau, Date.now());
    if (daXong(tongGiay, chay)) {
      setMocBatDau(null);
      setDaTichLuy(tongGiay);
      void chotSo(tongGiay);
    }
  }, [nhip, mocBatDau, daTichLuy, tongGiay, chotSo]);

  function batDau() {
    daGhi.current = false;
    batDauPhien.current = Date.now();
    setKetQua(null);
    setDaTichLuy(0);
    setMocBatDau(Date.now());
  }

  function tamDung() {
    setDaTichLuy(giayDaChay(daTichLuy, mocBatDau, Date.now()));
    setMocBatDau(null);
  }

  function chayTiep() {
    setMocBatDau(Date.now());
  }

  async function ketThuc() {
    const chay = giayDaChay(daTichLuy, mocBatDau, Date.now());
    setMocBatDau(null);
    setDaTichLuy(0);
    await chotSo(chay);
  }

  const dangChay = mocBatDau !== null;
  const dangMotLuot = dangChay || daTichLuy > 0;

  const tenSachChon = useMemo(
    () => (sachChon ? sach.get(sachChon)?.title : undefined),
    [sachChon, sach],
  );

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-1 text-2xl font-bold tracking-tight">Đồng hồ đọc</h1>
      <p className="mb-6" style={{ color: "var(--chu-mo)" }}>
        Đặt một khoảng thời gian rồi đọc cho hết khoảng đó. Xong lượt nào, thời
        gian cộng thẳng vào{" "}
        <Link href="/toi/thong-ke" style={{ color: "var(--nhan)" }}>
          thống kê đọc
        </Link>
        .
      </p>

      {!dangMotLuot && (
        <div className="mb-6 flex flex-wrap gap-2">
          {MOC_PHUT.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setPhut(m)}
              aria-pressed={phut === m}
              className="min-h-[44px] rounded-xl border px-4 text-sm font-medium"
              style={{
                borderColor: phut === m ? "var(--nhan)" : "var(--vien)",
                background: phut === m ? "var(--nhan-mo)" : "var(--nen-noi)",
              }}
            >
              {m} phút
            </button>
          ))}
        </div>
      )}

      <div
        className="mb-6 flex flex-col items-center rounded-xl border py-10"
        style={{ borderColor: "var(--vien)", background: "var(--nen-noi)" }}
      >
        <svg width="220" height="220" viewBox="0 0 220 220" aria-hidden>
          <circle
            cx="110"
            cy="110"
            r="96"
            fill="none"
            stroke="var(--nen-phu)"
            strokeWidth="12"
          />
          <circle
            cx="110"
            cy="110"
            r="96"
            fill="none"
            stroke="var(--nhan)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 96}
            strokeDashoffset={2 * Math.PI * 96 * (1 - tiLe)}
            transform="rotate(-90 110 110)"
          />
        </svg>

        <p
          className="-mt-[136px] mb-[96px] text-5xl font-bold tabular-nums"
          aria-live="off"
        >
          {dinhDangDongHo(conLai)}
        </p>

        <div className="flex flex-wrap justify-center gap-2">
          {!dangMotLuot && (
            <button
              type="button"
              onClick={batDau}
              className="min-h-[44px] rounded-xl px-5 text-sm font-medium"
              style={{ background: "var(--nhan)", color: "var(--chu-nhat)" }}
            >
              Bắt đầu {phut} phút
            </button>
          )}

          {dangChay && (
            <button
              type="button"
              onClick={tamDung}
              className="min-h-[44px] rounded-xl border px-5 text-sm font-medium"
              style={{ borderColor: "var(--vien)" }}
            >
              Tạm dừng
            </button>
          )}

          {!dangChay && daTichLuy > 0 && (
            <button
              type="button"
              onClick={chayTiep}
              className="min-h-[44px] rounded-xl px-5 text-sm font-medium"
              style={{ background: "var(--nhan)", color: "var(--chu-nhat)" }}
            >
              Chạy tiếp
            </button>
          )}

          {dangMotLuot && (
            <button
              type="button"
              onClick={() => void ketThuc()}
              className="min-h-[44px] rounded-xl border px-5 text-sm font-medium"
              style={{ borderColor: "var(--vien)" }}
            >
              Kết thúc sớm
            </button>
          )}
        </div>
      </div>

      {ketQua !== null && (
        <p
          className="mb-6 rounded-xl border p-4"
          style={{ borderColor: "var(--nhan)", background: "var(--nhan-mo)" }}
        >
          Đã ghi {dinhDangThoiLuong(ketQua)}
          {tenSachChon ? ` cho ${tenSachChon}` : ""}.{" "}
          <Link href="/toi/thong-ke" style={{ color: "var(--nhan)" }}>
            Xem thống kê
          </Link>
        </p>
      )}

      <section>
        <h2 className="mb-2 text-lg font-semibold">Đang đọc cuốn nào?</h2>
        {dangDoc.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--chu-mo)" }}>
            Giá sách chưa có cuốn nào ở mục đang đọc. Chạy đồng hồ vẫn được, thời
            gian sẽ được ghi mà không gắn với cuốn nào.
          </p>
        ) : (
          <select
            value={sachChon}
            onChange={(e) => setSachChon(e.target.value)}
            aria-label="Sách đang đọc"
            className="w-full rounded-lg border px-3 py-2 text-sm"
            style={{
              borderColor: "var(--vien)",
              background: "var(--nen-phu)",
              color: "var(--chu)",
            }}
          >
            <option value="">Không gắn với cuốn nào</option>
            {dangDoc.map((m) => (
              <option key={m.id} value={m.id}>
                {sach.get(m.id)?.title ?? m.id}
              </option>
            ))}
          </select>
        )}
      </section>
    </div>
  );
}
