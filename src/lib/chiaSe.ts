import type { Book } from "@/lib/db";

/**
 * Phân nhóm file trong kho sách của nhóm.
 *
 * Đợt này mọi file đều nằm trong IndexedDB của chính máy đang mở, nên nhóm
 * "người khác chia sẻ" gần như luôn rỗng. Vẫn tách sẵn hai nhánh để khi bật
 * backend, dữ liệu đồng bộ về chỉ việc chảy qua đúng hàm này.
 */
export interface NhomTepChiaSe {
  cuaToi: Book[];
  cuaNguoiKhac: Book[];
}

export function phanNhomTepChiaSe(
  sach: Book[],
  toiId: string,
): NhomTepChiaSe {
  const cuaToi: Book[] = [];
  const cuaNguoiKhac: Book[] = [];
  for (const s of sach) {
    if (!s.chiaSeNhom) continue;
    // File cũ chưa có `nguoiTaiLenId` thì coi như của chủ máy: chỉ máy này mới
    // ghi được vào bảng `books` khi chưa có đồng bộ.
    if ((s.nguoiTaiLenId ?? toiId) === toiId) cuaToi.push(s);
    else cuaNguoiKhac.push(s);
  }
  return { cuaToi, cuaNguoiKhac };
}

/** Tổng dung lượng file (byte) của một danh sách sách. */
export function tongDungLuong(sach: Book[]): number {
  let tong = 0;
  for (const s of sach) tong += s.file.size;
  return tong;
}

/** 1536 → "1,5 MB". Dừng ở GB vì file sách không lớn hơn thế. */
export function moTaDungLuong(byte: number): string {
  if (byte < 1024) return `${byte} B`;
  const donVi = ["KB", "MB", "GB"];
  let so = byte / 1024;
  let i = 0;
  while (so >= 1024 && i < donVi.length - 1) {
    so /= 1024;
    i += 1;
  }
  const lam = so >= 10 ? Math.round(so).toString() : so.toFixed(1);
  return `${lam.replace(".", ",")} ${donVi[i]}`;
}
