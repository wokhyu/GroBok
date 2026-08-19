/**
 * Vài con số tóm tắt cho trang hồ sơ: mục tiêu năm, xếp hạng đọc trong nhóm,
 * trung bình mỗi tháng.
 *
 * Hàm thuần, không chạm React và Dexie.
 */
import type { MucGiaSach, NguoiDung, ReadingSession } from "@/lib/db";
import { ngayDiaPhuong } from "./stats.ts";

/**
 * Số cuốn đã đọc xong trong một năm dương lịch.
 *
 * Mốc thời gian lấy `ketThucLuc` nếu có, không thì `capNhatLuc` — sách nhập tay
 * vào giá sách chỉ có mốc cập nhật.
 */
export function soCuonDaDocTrongNam(muc: MucGiaSach[], nam: number): number {
  let dem = 0;
  for (const m of muc) {
    if (m.trangThai !== "da-doc") continue;
    const moc = m.ketThucLuc ?? m.capNhatLuc;
    if (moc && new Date(moc).getFullYear() === nam) dem += 1;
  }
  return dem;
}

export interface XepHangDoc {
  /** 1 là đọc nhiều nhất. */
  hang: number;
  /** Tổng số người trong bảng, kể cả người dùng. */
  tong: number;
}

/**
 * Xếp hạng người dùng theo số cuốn đã đọc so với các thành viên khác.
 *
 * Thành viên mẫu chỉ có mảng `daDoc`, còn số của người dùng lấy từ giá sách
 * thật nên phải truyền vào chứ không đọc từ bản ghi `laToi`.
 */
export function xepHangDoc(
  nguoi: NguoiDung[],
  soCuonCuaToi: number,
): XepHangDoc {
  const nguoiKhac = nguoi.filter((n) => !n.laToi);
  const honToi = nguoiKhac.filter(
    (n) => (n.daDoc?.length ?? 0) > soCuonCuaToi,
  ).length;
  return { hang: honToi + 1, tong: nguoiKhac.length + 1 };
}

/**
 * Trung bình số phút đọc mỗi tháng, tính từ tháng có phiên đầu tiên tới tháng
 * này.
 *
 * Tháng không đọc gì vẫn nằm trong mẫu số: bỏ đi thì càng nghỉ nhiều con số
 * càng đẹp, ngược hẳn với ý nghĩa của nó.
 */
export function trungBinhPhutMoiThang(
  phien: ReadingSession[],
  homNay: string = ngayDiaPhuong(),
): number {
  if (phien.length === 0) return 0;

  let sonNhat = phien[0].date;
  let tongGiay = 0;
  for (const p of phien) {
    if (p.date < sonNhat) sonNhat = p.date;
    tongGiay += p.seconds;
  }

  const soThang = demThang(sonNhat.slice(0, 7), homNay.slice(0, 7));
  return Math.round(tongGiay / 60 / soThang);
}

/** Số tháng từ `tu` tới `den` (dạng 'YYYY-MM'), tính cả hai đầu, tối thiểu 1. */
function demThang(tu: string, den: string): number {
  const [nam1, thang1] = tu.split("-").map(Number);
  const [nam2, thang2] = den.split("-").map(Number);
  return Math.max(1, (nam2 - nam1) * 12 + (thang2 - thang1) + 1);
}
