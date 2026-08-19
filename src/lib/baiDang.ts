/**
 * Bài đăng người dùng tự viết: chia sẻ, trích đoạn, cảm nhận, một dòng, hỏi sách.
 *
 * Hàm thuần, không chạm React và Dexie. Đối xứng với `ghiChep.ts` — trang viết
 * bài dùng cả hai, vì trích đoạn và một dòng công khai vừa là ghi chép vừa là
 * bài đăng.
 */
import type { BaiDang, KieuGhiChep, SachRef } from "@/lib/db";
import { DAI_TOI_DA_MOT_DONG } from "./ghiChep.ts";

export type KieuVietBai = KieuGhiChep | "chia-se" | "hoi-sach";

export interface NhanKieuVietBai {
  ma: KieuVietBai;
  nhan: string;
  bieuTuong: string;
  moTa: string;
  /** Đúng khi kiểu này bắt buộc phải gắn một cuốn sách. */
  canSach: boolean;
}

export const KIEU_VIET_BAI: NhanKieuVietBai[] = [
  {
    ma: "chia-se",
    nhan: "Chia sẻ",
    bieuTuong: "✍️",
    moTa: "Kể chuyện đọc của bạn hôm nay",
    canSach: false,
  },
  {
    ma: "trich-doan",
    nhan: "Câu trong sách",
    bieuTuong: "❝",
    moTa: "Chép lại câu văn bạn muốn giữ",
    canSach: true,
  },
  {
    ma: "cam-nhan",
    nhan: "Cảm nhận",
    bieuTuong: "📖",
    moTa: "Viết dài bao nhiêu cũng được",
    canSach: true,
  },
  {
    ma: "mot-dong",
    nhan: "Một dòng",
    bieuTuong: "💬",
    moTa: "Một câu thôi, cho cuốn này",
    canSach: true,
  },
  {
    ma: "hoi-sach",
    nhan: "Xin gợi ý sách",
    bieuTuong: "🙋",
    moTa: "Hỏi mọi người nên đọc gì",
    canSach: false,
  },
];

export function canGanSach(kieu: KieuVietBai): boolean {
  return KIEU_VIET_BAI.find((k) => k.ma === kieu)?.canSach ?? false;
}

/** Kiểu bài đăng cũng lưu được thành ghi chép cá nhân. */
export function laKieuGhiChep(kieu: KieuVietBai): kieu is KieuGhiChep {
  return kieu === "trich-doan" || kieu === "cam-nhan" || kieu === "mot-dong";
}

/**
 * Tách thẻ `#tu-khoa` khỏi nội dung.
 *
 * Chấp nhận chữ có dấu tiếng Việt và dấu gạch dưới; dừng ở khoảng trắng hoặc
 * dấu câu. Thẻ trùng nhau chỉ giữ một lần, giữ nguyên thứ tự xuất hiện.
 */
export function tachHashtag(noiDung: string): string[] {
  const found = noiDung.match(/#[\p{L}\p{N}_]+/gu) ?? [];
  const da = new Set<string>();
  const kq: string[] = [];
  for (const t of found) {
    const the = t.slice(1);
    const khoa = the.toLowerCase();
    if (da.has(khoa)) continue;
    da.add(khoa);
    kq.push(the);
  }
  return kq;
}

/** Trả về câu báo lỗi, hoặc `null` khi bài đăng dùng được. */
export function kiemTraBaiDang(
  kieu: KieuVietBai,
  noiDung: string,
  sachRef?: SachRef,
): string | null {
  const chu = noiDung.trim();
  if (!chu) return "Chưa có chữ nào.";
  if (canGanSach(kieu) && !sachRef) {
    return "Kiểu bài này cần chọn một cuốn sách.";
  }
  if (kieu === "mot-dong" && chu.length > DAI_TOI_DA_MOT_DONG) {
    return `Một dòng cảm nhận tối đa ${DAI_TOI_DA_MOT_DONG} ký tự, đang có ${chu.length}.`;
  }
  return null;
}

export function taoBaiDang({
  id,
  tacGiaId,
  sachRef,
  kieu,
  noiDung,
  anhIds,
  diem,
  clbId,
  bayGio,
}: {
  id: string;
  tacGiaId: string;
  sachRef?: SachRef;
  kieu: KieuVietBai;
  noiDung: string;
  anhIds?: string[];
  diem?: number;
  clbId?: string;
  bayGio: number;
}): BaiDang {
  const chu = noiDung.trim();
  return {
    id,
    tacGiaId,
    sachRef,
    kieu,
    noiDung: chu,
    createdAt: bayGio,
    thich: 0,
    binhLuan: [],
    anhIds: anhIds && anhIds.length > 0 ? anhIds : undefined,
    // Chấm sao chỉ có nghĩa khi bài gắn với một cuốn sách; điểm ngoài 1..5 là
    // lỗi gọi hàm nên bỏ luôn thay vì hiển thị dãy sao vô nghĩa.
    diem: sachRef && diem && diem >= 1 && diem <= 5 ? Math.round(diem) : undefined,
    clbId,
    hashtag: tachHashtag(chu).length > 0 ? tachHashtag(chu) : undefined,
  };
}

/**
 * Cắt nội dung dài để thẻ trên bảng tin không chiếm cả màn hình.
 *
 * Trả về phần cắt và cờ báo còn nữa, để nơi gọi vẽ nút "xem thêm".
 */
export function catNoiDung(
  noiDung: string,
  toiDa = 280,
): { chu: string; conNua: boolean } {
  if (noiDung.length <= toiDa) return { chu: noiDung, conNua: false };
  const cat = noiDung.slice(0, toiDa);
  const khoangCuoi = cat.lastIndexOf(" ");
  return {
    chu: (khoangCuoi > toiDa * 0.6 ? cat.slice(0, khoangCuoi) : cat).trimEnd(),
    conNua: true,
  };
}
