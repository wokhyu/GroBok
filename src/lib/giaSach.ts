/**
 * Quy tắc của giá sách: đếm theo trạng thái, chuyển trạng thái, và gắn/gỡ sách
 * khỏi các giá tự tạo.
 *
 * Hàm thuần, nhận vào mục cũ và trả về mục mới, không tự ghi xuống Dexie. Nhờ
 * vậy `khoLocal` chỉ còn việc `put` kết quả, còn phần dễ sai thì kiểm thử được
 * bằng `node --test`.
 */
import type { MucGiaSach, SachRef, TrangThaiDoc } from "@/lib/db";

export interface NhanTrangThai {
  ma: TrangThaiDoc;
  nhan: string;
  bieuTuong: string;
}

export const TRANG_THAI: NhanTrangThai[] = [
  { ma: "muon-doc", nhan: "Muốn đọc", bieuTuong: "🔖" },
  { ma: "dang-doc", nhan: "Đang đọc", bieuTuong: "📖" },
  { ma: "da-doc", nhan: "Đã đọc", bieuTuong: "✅" },
];

const BANG_NHAN = new Map(TRANG_THAI.map((t) => [t.ma, t]));

export function nhanTrangThai(ma: TrangThaiDoc): string {
  return BANG_NHAN.get(ma)?.nhan ?? ma;
}

export function demTheoTrangThai(
  muc: MucGiaSach[],
): Record<TrangThaiDoc, number> {
  const dem: Record<TrangThaiDoc, number> = {
    "muon-doc": 0,
    "dang-doc": 0,
    "da-doc": 0,
  };
  for (const m of muc) dem[m.trangThai] += 1;
  return dem;
}

/**
 * Mục mới sau khi đổi trạng thái đọc.
 *
 * `batDauLuc` chỉ ghi một lần rồi giữ nguyên, `ketThucLuc` chỉ tồn tại khi sách
 * đang ở trạng thái đã đọc — đọc lại lần hai không được xoá mất mốc lần đầu, mà
 * gỡ cờ "đã đọc" cũng không được để lại ngày đọc xong cũ.
 */
export function chuyenTrangThai(
  cu: MucGiaSach | undefined,
  ref: SachRef,
  trangThai: TrangThaiDoc,
  bayGio: number,
): MucGiaSach {
  const dangDocHoacXong = trangThai === "dang-doc" || trangThai === "da-doc";

  return {
    id: ref,
    trangThai,
    giaIds: cu?.giaIds ?? [],
    diem: cu?.diem,
    batDauLuc: cu?.batDauLuc ?? (dangDocHoacXong ? bayGio : undefined),
    ketThucLuc: trangThai === "da-doc" ? (cu?.ketThucLuc ?? bayGio) : undefined,
    capNhatLuc: bayGio,
  };
}

/**
 * Gắn hoặc gỡ một giá tự tạo.
 * Cuốn chưa có trong giá sách thì được thêm mới ở trạng thái muốn đọc.
 */
export function datGia(
  cu: MucGiaSach | undefined,
  ref: SachRef,
  giaId: string,
  thuoc: boolean,
  bayGio: number,
): MucGiaSach {
  const goc = cu ?? chuyenTrangThai(undefined, ref, "muon-doc", bayGio);
  const dang = new Set(goc.giaIds);

  if (thuoc) dang.add(giaId);
  else dang.delete(giaId);

  return { ...goc, giaIds: Array.from(dang), capNhatLuc: bayGio };
}

/** Chấm điểm cá nhân cho một cuốn, 1..5. Chấm lại đúng số cũ nghĩa là bỏ chấm. */
export function datDiem(
  cu: MucGiaSach | undefined,
  ref: SachRef,
  diem: number,
  bayGio: number,
): MucGiaSach {
  const goc = cu ?? chuyenTrangThai(undefined, ref, "da-doc", bayGio);
  return {
    ...goc,
    diem: goc.diem === diem ? undefined : diem,
    capNhatLuc: bayGio,
  };
}

/** Các mục còn nằm trong một giá tự tạo. */
export function locTheoGia(muc: MucGiaSach[], giaId: string): MucGiaSach[] {
  return muc.filter((m) => m.giaIds.includes(giaId));
}
