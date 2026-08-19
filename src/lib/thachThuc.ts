/**
 * Thử thách đọc có thời hạn: đọc đủ số cuốn hoặc đủ số phút trong khoảng ngày.
 *
 * Hàm thuần, không chạm React và Dexie. Mốc thời gian dùng chuỗi 'YYYY-MM-DD'
 * cho khớp `ReadingSession.date`, nhờ vậy so sánh khoảng chỉ là so sánh chuỗi
 * và không dính lệch múi giờ.
 */
import type { MucGiaSach, ReadingSession, ThachThuc } from "@/lib/db";
import { ngayDiaPhuong } from "./stats.ts";

export type TrangThaiThachThuc = "sap-mo" | "dang-chay" | "da-dong";

export function trangThaiThachThuc(
  tt: ThachThuc,
  homNay: string = ngayDiaPhuong(),
): TrangThaiThachThuc {
  if (homNay < tt.batDau) return "sap-mo";
  if (homNay > tt.ketThuc) return "da-dong";
  return "dang-chay";
}

export function nhanTrangThai(tt: TrangThaiThachThuc): string {
  if (tt === "sap-mo") return "Sắp mở";
  if (tt === "da-dong") return "Đã đóng";
  return "Đang chạy";
}

/** Trong khoảng, tính cả ngày đầu lẫn ngày cuối. */
export function trongKhoang(ngay: string, tt: ThachThuc): boolean {
  return ngay >= tt.batDau && ngay <= tt.ketThuc;
}

/**
 * Số ngày còn lại, tính cả hôm nay.
 *
 * Chưa mở thì trả về trọn số ngày của thử thách; đã đóng thì 0.
 */
export function ngayConLai(
  tt: ThachThuc,
  homNay: string = ngayDiaPhuong(),
): number {
  if (homNay > tt.ketThuc) return 0;
  const tu = homNay < tt.batDau ? tt.batDau : homNay;
  return soNgayGiua(tu, tt.ketThuc) + 1;
}

/** Khoảng cách ngày giữa hai chuỗi 'YYYY-MM-DD'. */
function soNgayGiua(tu: string, den: string): number {
  const a = Date.parse(`${tu}T00:00:00Z`);
  const b = Date.parse(`${den}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

export interface TienDoThachThuc {
  daDat: number;
  mucTieu: number;
  /** 0..1, đã chặn trên để thanh tiến độ không tràn khi vượt mục tiêu. */
  tiLe: number;
  xong: boolean;
}

/**
 * Tiến độ của chính người dùng.
 *
 * Mục tiêu số cuốn đếm những cuốn *đọc xong* trong khoảng: sách đọc xong trước
 * khi thử thách mở không được tính, nếu không ai cũng về đích ngay hôm đầu.
 */
export function tienDoThachThuc(
  tt: ThachThuc,
  phien: ReadingSession[],
  muc: MucGiaSach[],
): TienDoThachThuc {
  const daDat =
    tt.loaiMucTieu === "so-phut"
      ? Math.floor(
          phien
            .filter((p) => trongKhoang(p.date, tt))
            .reduce((t, p) => t + p.seconds, 0) / 60,
        )
      : muc.filter(
          (m) =>
            m.trangThai === "da-doc" &&
            m.ketThucLuc !== undefined &&
            trongKhoang(ngayDiaPhuong(new Date(m.ketThucLuc)), tt),
        ).length;

  const mucTieu = Math.max(1, tt.mucTieu);
  return {
    daDat,
    mucTieu: tt.mucTieu,
    tiLe: Math.min(1, daDat / mucTieu),
    xong: daDat >= tt.mucTieu,
  };
}

export function nhanMucTieu(tt: ThachThuc): string {
  return tt.loaiMucTieu === "so-phut"
    ? `${tt.mucTieu} phút`
    : `${tt.mucTieu} cuốn`;
}

/**
 * Hashtag đại diện cho thử thách.
 *
 * Bài đăng không có trường trỏ thẳng tới thử thách; gắn thẻ trong thân bài là
 * cách nối hai bên, cũng là cách người dùng vẫn dùng để nhóm bài với nhau.
 */
export function hashtagThachThuc(tt: ThachThuc): string {
  return tt.id.replace(/^tt-/, "");
}

/** 'YYYY-MM-DD' rút thành 'DD/MM' cho dòng tóm tắt. */
export function ngayGon(ngay: string): string {
  const [, thang, ngayTrongThang] = ngay.split("-");
  return `${ngayTrongThang}/${thang}`;
}

/** Sắp thử thách theo thứ tự người dùng quan tâm: đang chạy, sắp mở, đã đóng. */
export function sapThachThuc(
  ds: ThachThuc[],
  homNay: string = ngayDiaPhuong(),
): ThachThuc[] {
  const thuTu: Record<TrangThaiThachThuc, number> = {
    "dang-chay": 0,
    "sap-mo": 1,
    "da-dong": 2,
  };
  return [...ds].sort((a, b) => {
    const d = thuTu[trangThaiThachThuc(a, homNay)] - thuTu[trangThaiThachThuc(b, homNay)];
    if (d !== 0) return d;
    // Cùng nhóm thì cái sắp hết hạn lên trước — đó là cái cần để mắt tới.
    return a.ketThuc.localeCompare(b.ketThuc);
  });
}
