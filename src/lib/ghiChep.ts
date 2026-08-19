/**
 * Ghi chép của người dùng: trích đoạn chép lại, cảm nhận dài, một dòng cảm nhận.
 *
 * Toàn bộ file là hàm thuần, không chạm React và không chạm Dexie, để kiểm thử
 * được bằng `node --test`. Trang ghi chép và bảng tin chỉ hiển thị kết quả.
 */
import type { BaiDang, GhiChep, KieuGhiChep, SachRef } from "@/lib/db";

export type KieuBaiDang = KieuGhiChep | "chia-se" | "hoi-sach";

const NHAN: Record<KieuBaiDang, string> = {
  "trich-doan": "Trích đoạn",
  "cam-nhan": "Cảm nhận",
  "mot-dong": "Một dòng",
  "chia-se": "Chia sẻ",
  "hoi-sach": "Xin gợi ý sách",
};

export function nhanKieu(kieu: KieuBaiDang): string {
  return NHAN[kieu] ?? kieu;
}

export interface NhanKieuGhiChep {
  ma: KieuGhiChep;
  nhan: string;
  bieuTuong: string;
  /** Câu gợi ý hiện trong ô nhập, để người dùng biết nên viết gì. */
  moTa: string;
}

export const KIEU_GHI_CHEP: NhanKieuGhiChep[] = [
  {
    ma: "trich-doan",
    nhan: "Trích đoạn",
    bieuTuong: "❝",
    moTa: "Chép lại câu văn bạn muốn giữ",
  },
  {
    ma: "cam-nhan",
    nhan: "Cảm nhận",
    bieuTuong: "✍️",
    moTa: "Viết dài bao nhiêu cũng được",
  },
  {
    ma: "mot-dong",
    nhan: "Một dòng",
    bieuTuong: "💬",
    moTa: "Một câu thôi, cho cuốn này",
  },
];

/** Một dòng cảm nhận mà dài quá thì không còn là một dòng nữa. */
export const DAI_TOI_DA_MOT_DONG = 140;

/** Trả về câu báo lỗi, hoặc `null` khi nội dung dùng được. */
export function kiemTraGhiChep(
  kieu: KieuGhiChep,
  noiDung: string,
): string | null {
  const chu = noiDung.trim();
  if (!chu) return "Chưa có chữ nào.";
  if (kieu === "mot-dong" && chu.length > DAI_TOI_DA_MOT_DONG) {
    return `Một dòng cảm nhận tối đa ${DAI_TOI_DA_MOT_DONG} ký tự, đang có ${chu.length}.`;
  }
  return null;
}

export function taoGhiChep({
  id,
  sachRef,
  kieu,
  noiDung,
  trang,
  riengTu,
  bayGio,
  daDangId,
}: {
  id: string;
  sachRef: SachRef;
  kieu: KieuGhiChep;
  noiDung: string;
  trang?: number;
  riengTu: boolean;
  bayGio: number;
  daDangId?: string;
}): GhiChep {
  return {
    id,
    sachRef,
    kieu,
    noiDung: noiDung.trim(),
    // Số trang chỉ có nghĩa với trích đoạn; kiểu khác mà mang theo số trang thì
    // trang ghi chép sẽ hiện một con số không ai hiểu ở đâu ra.
    trang: kieu === "trich-doan" && trang ? trang : undefined,
    riengTu,
    createdAt: bayGio,
    thich: 0,
    daDangId,
  };
}

export interface LocGhiChep {
  sachRef?: SachRef;
  kieu?: KieuGhiChep;
  /** Bỏ trống thì lấy cả riêng tư lẫn công khai. */
  riengTu?: boolean;
}

/** Lọc rồi sắp mới nhất trước. */
export function locGhiChep(ds: GhiChep[], loc: LocGhiChep = {}): GhiChep[] {
  return ds
    .filter(
      (g) =>
        (loc.sachRef === undefined || g.sachRef === loc.sachRef) &&
        (loc.kieu === undefined || g.kieu === loc.kieu) &&
        (loc.riengTu === undefined || g.riengTu === loc.riengTu),
    )
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function demTheoKieu(ds: GhiChep[]): Record<KieuGhiChep, number> {
  const dem: Record<KieuGhiChep, number> = {
    "trich-doan": 0,
    "cam-nhan": 0,
    "mot-dong": 0,
  };
  for (const g of ds) dem[g.kieu] += 1;
  return dem;
}

/** Một mục trên bảng tin, dù đến từ bài đăng mẫu hay ghi chép của người dùng. */
export interface MucBangTin {
  id: string;
  nguon: "bai-dang" | "ghi-chep";
  /** Bỏ trống nghĩa là của chính người đang dùng máy. */
  tacGiaId?: string;
  kieu: KieuBaiDang;
  noiDung: string;
  sachRef?: SachRef;
  createdAt: number;
  thich: number;
  daThich?: boolean;
  soBinhLuan: number;
  /** Id trong bảng `anh`. */
  anhIds?: string[];
  /** Chấm sao kèm bài, 1..5. */
  diem?: number;
}

/**
 * Trộn bài đăng mẫu với ghi chép công khai của người dùng thành một dòng thời gian.
 *
 * Ghi chép riêng tư bị loại ngay ở đây chứ không lọc ở tầng giao diện, để không
 * có màn hình nào lỡ tay hiện nhầm.
 */
export function tronBangTin(
  baiDang: BaiDang[],
  ghiChep: GhiChep[],
  gioiHan?: number,
): MucBangTin[] {
  const tuBaiDang: MucBangTin[] = baiDang.map((b) => ({
    id: b.id,
    nguon: "bai-dang",
    tacGiaId: b.tacGiaId,
    kieu: b.kieu,
    noiDung: b.noiDung,
    sachRef: b.sachRef,
    createdAt: b.createdAt,
    thich: b.thich,
    daThich: b.daThich,
    soBinhLuan: b.binhLuan.length,
    anhIds: b.anhIds,
    diem: b.diem,
  }));

  const tuGhiChep: MucBangTin[] = ghiChep
    // `daDangId` nghĩa là ghi chép này đã có một bài đăng sinh đôi ở trang viết
    // bài; giữ cả hai thì bảng tin hiện trùng đúng một nội dung hai lần.
    .filter((g) => !g.riengTu && !g.daDangId)
    .map((g) => ({
      id: g.id,
      nguon: "ghi-chep",
      kieu: g.kieu,
      noiDung: g.noiDung,
      sachRef: g.sachRef,
      createdAt: g.createdAt,
      thich: g.thich,
      soBinhLuan: 0,
    }));

  const tron = [...tuBaiDang, ...tuGhiChep].sort(
    (a, b) => b.createdAt - a.createdAt,
  );
  return gioiHan === undefined ? tron : tron.slice(0, gioiHan);
}
