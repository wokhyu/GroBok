/**
 * Logic của câu lạc bộ đọc sách: bốn tab, quyền đăng, gom ảnh và gom tin nhắn
 * theo ngày.
 *
 * Hàm thuần, không chạm React và Dexie, để test bằng `node --test`.
 */
import type { BaiDang, CauLacBo, TinNhanClb } from "@/lib/db";
import { ngayDiaPhuong } from "./stats.ts";

export type TabClb = "trang-chu" | "bai-dang" | "anh" | "chat";

export interface NhanTabClb {
  ma: TabClb;
  nhan: string;
}

export const TAB_CLB: NhanTabClb[] = [
  { ma: "trang-chu", nhan: "Trang chủ" },
  { ma: "bai-dang", nhan: "Bài đăng" },
  { ma: "anh", nhan: "Ảnh" },
  { ma: "chat", nhan: "Chat" },
];

/** Đọc tham số `?tab=`; giá trị lạ thì về tab mặc định thay vì báo lỗi. */
export function tabHopLe(gia: string | null | undefined): TabClb {
  return TAB_CLB.some((t) => t.ma === gia) ? (gia as TabClb) : "trang-chu";
}

/** Chỉ thành viên mới đăng bài và chat được. */
export function quyenDang(clb: CauLacBo, nguoiId: string): boolean {
  return clb.thanhVienIds.includes(nguoiId);
}

/**
 * Mọi ảnh trong bài đăng của nhóm, mới nhất trước.
 *
 * Tab Ảnh không có kho ảnh riêng: ảnh nào cũng thuộc về một bài đăng nào đó,
 * nên gom lại từ bài chứ không lưu thêm một bảng nữa.
 */
export function gomAnhCuaClb(baiDang: BaiDang[]): string[] {
  return [...baiDang]
    .sort((a, b) => b.createdAt - a.createdAt)
    .flatMap((b) => b.anhIds ?? []);
}

export interface TomTatClb {
  soThanhVien: number;
  soBai: number;
  soTin: number;
  /** Mốc mới nhất trong bài đăng và tin nhắn; không có gì thì lấy ngày lập nhóm. */
  hoatDongLuc: number;
}

export function tomTatClb(
  clb: CauLacBo,
  baiDang: BaiDang[],
  chat: TinNhanClb[],
): TomTatClb {
  const moc = [
    ...baiDang.map((b) => b.createdAt),
    ...chat.map((t) => t.createdAt),
  ];
  return {
    soThanhVien: clb.thanhVienIds.length,
    soBai: baiDang.length,
    soTin: chat.length,
    hoatDongLuc: moc.length > 0 ? Math.max(...moc) : clb.createdAt,
  };
}

export interface NhomTinTheoNgay {
  /** 'YYYY-MM-DD' theo giờ máy. */
  ngay: string;
  tin: TinNhanClb[];
}

/**
 * Chia dòng chat thành từng ngày để chèn vạch ngăn.
 *
 * Cũ nhất trước, đúng chiều đọc của khung chat: tin mới rơi xuống đáy.
 */
export function gomTinTheoNgay(chat: TinNhanClb[]): NhomTinTheoNgay[] {
  const theoThuTu = [...chat].sort((a, b) => a.createdAt - b.createdAt);
  const nhom: NhomTinTheoNgay[] = [];

  for (const tin of theoThuTu) {
    const ngay = ngayDiaPhuong(new Date(tin.createdAt));
    const cuoi = nhom[nhom.length - 1];
    if (cuoi && cuoi.ngay === ngay) cuoi.tin.push(tin);
    else nhom.push({ ngay, tin: [tin] });
  }

  return nhom;
}

/** Nhãn vạch ngăn ngày trong khung chat: hôm nay, hôm qua, hoặc ngày cụ thể. */
export function nhanNgayChat(ngay: string, bayGio: Date = new Date()): string {
  const homNay = ngayDiaPhuong(bayGio);
  if (ngay === homNay) return "Hôm nay";

  const homQua = new Date(bayGio);
  homQua.setDate(homQua.getDate() - 1);
  if (ngay === ngayDiaPhuong(homQua)) return "Hôm qua";

  const [nam, thang, ngayTrongThang] = ngay.split("-");
  return `${ngayTrongThang}/${thang}/${nam}`;
}
