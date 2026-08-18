/**
 * Tìm người đọc hợp gu và người đang đọc chung một cuốn.
 *
 * Toàn bộ file là hàm thuần, không chạm React và không chạm Dexie, nên kiểm thử
 * được bằng `node --test`. Giao diện chỉ nhận danh sách đã xếp rồi vẽ ra.
 */
import type { NguoiDung, SachRef } from "@/lib/db";

/** Sách chung nói lên nhiều hơn thể loại chung: hai người cùng đọc Sống mòn
 * gần nhau hơn hai người cùng tích ô "văn học Việt". */
const TRONG_SO_SACH = 0.75;
const TRONG_SO_SO_THICH = 0.25;

/**
 * Hệ số Jaccard: phần chung chia phần hợp.
 *
 * Chọn Jaccard chứ không đếm số phần tử chung, vì người đọc trăm cuốn sẽ trùng
 * với tất cả mọi người nếu chỉ đếm; chia cho phần hợp thì người đọc ít mà trùng
 * nhiều vẫn được xếp cao.
 */
export function jaccard(a: Iterable<string>, b: Iterable<string>): number {
  const tapA = new Set(a);
  const tapB = new Set(b);
  if (tapA.size === 0 || tapB.size === 0) return 0;

  let chung = 0;
  for (const x of tapA) if (tapB.has(x)) chung++;

  return chung / (tapA.size + tapB.size - chung);
}

/** Toàn bộ sách gắn với một người: đang đọc, đã đọc và sách để đời. */
export function sachCuaNguoi(nd: NguoiDung): SachRef[] {
  return Array.from(
    new Set([
      ...(nd.dangDoc ?? []),
      ...(nd.daDoc ?? []),
      ...(nd.sachDeDoi ?? []),
    ]),
  );
}

export interface GuCuaToi {
  sach: SachRef[];
  soThich: string[];
}

export interface NguoiHopGu {
  nguoi: NguoiDung;
  /** 0..1. Càng cao càng giống gu. */
  diem: number;
  sachChung: SachRef[];
  soThichChung: string[];
}

/**
 * Xếp người dùng khác theo mức hợp gu với mình.
 *
 * `boQua` là những người không cần gợi ý nữa — chính mình và những người đã
 * theo dõi. Người không có điểm nào bị loại hẳn: gợi ý một người chẳng chung gì
 * thì thà để trống còn hơn.
 */
export function nguoiHopGu(
  toi: GuCuaToi,
  nguoiKhac: NguoiDung[],
  { boQua = [], soLuong = 5 }: { boQua?: Iterable<string>; soLuong?: number } = {},
): NguoiHopGu[] {
  const bo = new Set(boQua);
  const sachToi = new Set(toi.sach);
  const thichToi = new Set(toi.soThich);

  return nguoiKhac
    .filter((n) => !bo.has(n.id) && !n.laToi)
    .map((n) => {
      const sachHo = sachCuaNguoi(n);
      const diem =
        TRONG_SO_SACH * jaccard(sachToi, sachHo) +
        TRONG_SO_SO_THICH * jaccard(thichToi, n.soThich);

      return {
        nguoi: n,
        diem,
        sachChung: sachHo.filter((s) => sachToi.has(s)),
        soThichChung: n.soThich.filter((t) => thichToi.has(t)),
      };
    })
    .filter((x) => x.diem > 0)
    .sort((a, b) => b.diem - a.diem || a.nguoi.id.localeCompare(b.nguoi.id))
    .slice(0, soLuong);
}

/** Những người đang đọc hoặc đã đọc đúng cuốn này. */
export function nguoiDocChungSach(
  ref: SachRef,
  nguoi: NguoiDung[],
  soLuong = 8,
): NguoiDung[] {
  return nguoi
    .filter((n) => !n.laToi && sachCuaNguoi(n).includes(ref))
    .slice(0, soLuong);
}
