import type { KieuThongBao, ThongBao } from "@/lib/db";
import { ngayDiaPhuong } from "./stats.ts";

/**
 * Câu mô tả một thông báo.
 *
 * Chủ ngữ do bên gọi ghép vào trước (tên người), ở đây chỉ trả phần vị ngữ để
 * tên người còn bấm sang trang hồ sơ được.
 */
export function moTaThongBao(kieu: KieuThongBao): string {
  switch (kieu) {
    case "thich":
      return "đã thích bài của bạn";
    case "binh-luan":
      return "đã bình luận bài của bạn";
    case "theo-doi":
      return "đã theo dõi bạn";
    case "chat-clb":
      return "đã nhắn trong câu lạc bộ";
    case "thach-thuc":
      return "rủ bạn vào thử thách đọc";
  }
}

/** Biểu tượng đứng cạnh mỗi dòng, phân biệt loại khi lướt nhanh. */
export function bieuTuongThongBao(kieu: KieuThongBao): string {
  switch (kieu) {
    case "thich":
      return "♥";
    case "binh-luan":
      return "💬";
    case "theo-doi":
      return "👤";
    case "chat-clb":
      return "👥";
    case "thach-thuc":
      return "🎯";
  }
}

export function demChuaDoc(ds: ThongBao[]): number {
  return ds.filter((t) => !t.daDoc).length;
}

export interface NhomThongBao {
  /** 'YYYY-MM-DD'. */
  ngay: string;
  nhan: string;
  muc: ThongBao[];
}

/**
 * Gom thông báo theo ngày, mới nhất trước.
 *
 * Nhãn nhóm dùng "Hôm nay"/"Hôm qua" cho hai ngày gần nhất vì đó là phần người
 * dùng đọc thật; xa hơn thì hiện ngày tháng cho gọn.
 */
export function gomTheoNgay(
  ds: ThongBao[],
  bayGio: number = Date.now(),
): NhomThongBao[] {
  const homNay = ngayDiaPhuong(new Date(bayGio));
  const homQua = ngayDiaPhuong(new Date(bayGio - 86_400_000));

  const bang = new Map<string, ThongBao[]>();
  for (const t of [...ds].sort((a, b) => b.createdAt - a.createdAt)) {
    const ngay = ngayDiaPhuong(new Date(t.createdAt));
    const cu = bang.get(ngay);
    if (cu) cu.push(t);
    else bang.set(ngay, [t]);
  }

  return Array.from(bang.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([ngay, muc]) => ({ ngay, nhan: nhanNgay(ngay, homNay, homQua), muc }));
}

function nhanNgay(ngay: string, homNay: string, homQua: string): string {
  if (ngay === homNay) return "Hôm nay";
  if (ngay === homQua) return "Hôm qua";
  const [nam, thang, ngayTrongThang] = ngay.split("-");
  return `${Number(ngayTrongThang)}/${Number(thang)}/${nam}`;
}
