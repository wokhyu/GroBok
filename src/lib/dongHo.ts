/**
 * Đồng hồ đọc tập trung: chọn một khoảng thời gian rồi đọc cho hết khoảng đó.
 *
 * Toàn bộ file là hàm thuần để kiểm thử bằng `node --test`. Phần đếm ngược thật
 * nằm ở trang `/dong-ho`, chỉ gọi các hàm dưới đây.
 */
import type { ReadingSession } from "@/lib/db";

/** Các mốc quen thuộc, tính bằng phút. */
export const MOC_PHUT = [10, 15, 25, 45];

/** Id ghi vào phiên đọc khi người dùng chạy đồng hồ mà không chọn cuốn nào. */
export const KHONG_CHON_SACH = "dong-ho";

/** "25:00", "09:07". Số âm bị kẹp về 0 để lúc hết giờ không hiện dấu trừ. */
export function dinhDangDongHo(giay: number): string {
  const con = Math.max(0, Math.round(giay));
  const phut = Math.floor(con / 60);
  const du = con % 60;
  return `${String(phut).padStart(2, "0")}:${String(du).padStart(2, "0")}`;
}

/**
 * Số giây đã đọc trong một lượt chạy đồng hồ.
 *
 * `mocBatDau` là lúc bấm chạy lần gần nhất, `daTichLuy` là phần đã đếm được của
 * những lượt trước khi tạm dừng — tách hai phần ra thì tạm dừng rồi chạy tiếp
 * không làm mất thời gian đã đọc.
 */
export function giayDaChay(
  daTichLuy: number,
  mocBatDau: number | null,
  bayGio: number,
): number {
  if (mocBatDau === null) return daTichLuy;
  return daTichLuy + Math.max(0, (bayGio - mocBatDau) / 1000);
}

export function giayConLai(tongGiay: number, daChay: number): number {
  return Math.max(0, tongGiay - daChay);
}

export function daXong(tongGiay: number, daChay: number): boolean {
  return daChay >= tongGiay;
}

/** Phần trăm hoàn thành, 0..1 — dùng để vẽ vòng tiến độ. */
export function tiLeXong(tongGiay: number, daChay: number): number {
  if (tongGiay <= 0) return 1;
  return Math.min(1, daChay / tongGiay);
}

/**
 * Dựng bản ghi phiên đọc từ một lượt chạy đồng hồ.
 *
 * Trả `null` khi chưa đọc đủ một giây, để không ghi rác vào bảng phiên đọc mỗi
 * lần người dùng bấm nhầm rồi thoát ngay.
 */
export function phienTuDongHo({
  bookId,
  batDauLuc,
  giayDaDoc,
  ngay,
}: {
  bookId: string;
  batDauLuc: number;
  giayDaDoc: number;
  ngay: string;
}): ReadingSession | null {
  const giay = Math.round(giayDaDoc);
  if (giay < 1) return null;
  return { bookId, date: ngay, startedAt: batDauLuc, seconds: giay };
}
