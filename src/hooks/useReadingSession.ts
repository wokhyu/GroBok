"use client";

import { useEffect, useRef } from "react";
import { kho } from "@/lib/repo";
import { ngayDiaPhuong } from "@/lib/stats";

const NHIP_MS = 5_000;
/** Quá ngần này không có tương tác thì coi như người dùng đã bỏ đi. */
const NGUONG_IDLE_MS = 60_000;
const CHU_KY_GHI_MS = 30_000;

/**
 * Đo thời gian đọc thực tế của một cuốn sách.
 *
 * Không lấy hiệu số giữa lúc mở và lúc đóng sách: người ta hay mở tab rồi đi
 * làm việc khác. Thời gian chỉ được cộng khi tab đang hiển thị **và** có tương
 * tác trong vòng một phút gần nhất.
 *
 * Trả về hàm `danhDauHoatDong` để trình đọc gọi mỗi khi lật trang — lật trang
 * là dấu hiệu đang đọc rõ nhất, kể cả khi người dùng không chạm chuột.
 */
export function useReadingSession(bookId: string | null) {
  const lanHoatDongCuoi = useRef(Date.now());
  const giayTichLuy = useRef(0);
  const daGhi = useRef(0);
  const batDauPhien = useRef(Date.now());

  const danhDauHoatDong = useRef(() => {
    lanHoatDongCuoi.current = Date.now();
  }).current;

  useEffect(() => {
    if (!bookId) return;

    lanHoatDongCuoi.current = Date.now();
    giayTichLuy.current = 0;
    daGhi.current = 0;
    batDauPhien.current = Date.now();

    const ghiXuongKho = () => {
      const chuaGhi = giayTichLuy.current - daGhi.current;
      if (chuaGhi < 1) return;
      daGhi.current = giayTichLuy.current;
      void kho.ghiPhienDoc({
        bookId,
        date: ngayDiaPhuong(),
        startedAt: batDauPhien.current,
        seconds: Math.round(chuaGhi),
      });
    };

    const nhip = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lanHoatDongCuoi.current > NGUONG_IDLE_MS) return;
      giayTichLuy.current += NHIP_MS / 1000;
    }, NHIP_MS);

    const nhipGhi = setInterval(ghiXuongKho, CHU_KY_GHI_MS);

    const suKien = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    for (const s of suKien) {
      window.addEventListener(s, danhDauHoatDong, { passive: true });
    }

    // Rời tab thì chốt sổ ngay, phòng khi người dùng đóng luôn cửa sổ.
    const khiAnHien = () => {
      if (document.visibilityState === "hidden") ghiXuongKho();
      else lanHoatDongCuoi.current = Date.now();
    };
    document.addEventListener("visibilitychange", khiAnHien);
    window.addEventListener("beforeunload", ghiXuongKho);

    return () => {
      clearInterval(nhip);
      clearInterval(nhipGhi);
      for (const s of suKien) window.removeEventListener(s, danhDauHoatDong);
      document.removeEventListener("visibilitychange", khiAnHien);
      window.removeEventListener("beforeunload", ghiXuongKho);
      ghiXuongKho();
    };
  }, [bookId, danhDauHoatDong]);

  return { danhDauHoatDong };
}
