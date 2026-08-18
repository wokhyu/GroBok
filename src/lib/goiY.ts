/**
 * Chấm điểm và xếp thứ tự sách gợi ý.
 *
 * Toàn bộ file là hàm thuần, không chạm React và không chạm Dexie, nên kiểm thử
 * được bằng `node --test`. Giao diện chỉ nhận danh sách đã sắp rồi vẽ ra.
 */
import type { SachDanhMuc } from "@/lib/db";

/** Khớp nhãn tâm trạng là tín hiệu mạnh nhất: người dùng vừa nói thẳng họ muốn gì. */
const DIEM_TAM_TRANG = 10;
/** Mỗi thể loại quan tâm khớp thêm một ít, nhưng không đè được tâm trạng. */
const DIEM_THE_LOAI = 4;
/** Biên độ xáo trộn hằng ngày: đủ để đảo hai cuốn ngang điểm, không đủ để vượt một bậc thể loại. */
const BIEN_DO_XAO = 2;

export interface BoiCanhGoiY {
  /** Mã tâm trạng đang chọn, ví dụ "buon". Bỏ trống thì chỉ xét sở thích. */
  tamTrang?: string;
  /** Mã thể loại người dùng quan tâm. */
  soThich?: string[];
  /** Id sách (không kèm tiền tố) đã đọc xong — bị loại khỏi gợi ý. */
  daDoc?: Iterable<string>;
  /** Ngày dạng 'YYYY-MM-DD'. Cùng một ngày thì thứ tự không đổi, sang ngày mới thì xáo lại. */
  ngay?: string;
}

/**
 * Điểm càng cao càng nên gợi ý. Không bao giờ âm, nên gọi riêng lẻ vẫn có nghĩa
 * kể cả với cuốn chẳng khớp gì.
 */
export function chamDiemSach(sach: SachDanhMuc, boiCanh: BoiCanhGoiY): number {
  let diem = 0;

  if (boiCanh.tamTrang && sach.tamTrang.includes(boiCanh.tamTrang)) {
    diem += DIEM_TAM_TRANG;
  }

  if (boiCanh.soThich?.length) {
    const quanTam = new Set(boiCanh.soThich);
    for (const tl of sach.theLoai) {
      if (quanTam.has(tl)) diem += DIEM_THE_LOAI;
    }
  }

  // Điểm trung bình chỉ dao động trong khoảng hẹp (cỡ 3,5–4,9) nên nó đóng vai
  // trò phân định giữa các cuốn khớp ngang nhau, không lật ngược được thứ hạng.
  diem += sach.diemTb ?? 0;

  if (boiCanh.ngay) diem += xaoTheoNgay(sach.id, boiCanh.ngay);

  return diem;
}

/**
 * Sắp xếp danh mục theo mức phù hợp và cắt lấy phần đầu.
 * Sách đã đọc bị loại hẳn: gợi ý lại cuốn vừa gấp lại là vô nghĩa.
 */
export function goiYSach(
  danhMuc: SachDanhMuc[],
  boiCanh: BoiCanhGoiY,
  soLuong = 12,
): SachDanhMuc[] {
  const bo = new Set(boiCanh.daDoc ?? []);

  return danhMuc
    .filter((s) => !bo.has(s.id))
    .map((s) => ({ sach: s, diem: chamDiemSach(s, boiCanh) }))
    .sort(
      (a, b) =>
        b.diem - a.diem ||
        (b.sach.luotDanhGia ?? 0) - (a.sach.luotDanhGia ?? 0) ||
        a.sach.id.localeCompare(b.sach.id),
    )
    .slice(0, soLuong)
    .map((x) => x.sach);
}

/** Xếp hạng theo mức phổ biến, không phụ thuộc sở thích của ai. */
export function bangXepHang(danhMuc: SachDanhMuc[], soLuong = 10): SachDanhMuc[] {
  return [...danhMuc]
    .sort(
      (a, b) =>
        (b.luotDanhGia ?? 0) - (a.luotDanhGia ?? 0) ||
        (b.diemTb ?? 0) - (a.diemTb ?? 0) ||
        a.id.localeCompare(b.id),
    )
    .slice(0, soLuong);
}

/**
 * Số giả ngẫu nhiên trong [0, BIEN_DO_XAO), suy ra từ id sách và ngày.
 *
 * Không dùng `Math.random()` vì danh sách sẽ nhảy loạn mỗi lần render lại; cũng
 * không bỏ hẳn xáo trộn vì như vậy mở app ngày nào cũng thấy đúng chừng ấy cuốn.
 */
function xaoTheoNgay(id: string, ngay: string): number {
  const s = `${id}|${ngay}`;
  let hash = 2166136261;
  for (let i = 0; i < s.length; i++) {
    hash ^= s.charCodeAt(i);
    // Hằng số FNV-1a; Math.imul giữ phép nhân trong 32 bit thay vì rơi sang số thực.
    hash = Math.imul(hash, 16777619);
  }

  // Trộn lần cuối. Không có bước này, hai chuỗi khác nhau đúng ký tự cuối (ngày
  // 18 và ngày 19) cho ra hai giá trị sát nhau, thứ tự gợi ý gần như đứng im.
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 2246822507);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 3266489909);
  hash ^= hash >>> 16;

  return ((hash >>> 0) / 4294967296) * BIEN_DO_XAO;
}
