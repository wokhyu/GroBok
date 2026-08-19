/**
 * Tìm kiếm gộp cho trang Khám phá: một ô gõ, kết quả chia thành sách, tác giả,
 * thể loại và thành viên.
 *
 * Hàm thuần, không chạm React và Dexie. Việc so khớp bỏ dấu nằm ở
 * `vietnamese.ts` nên gõ "canh dong" vẫn ra "Cánh đồng bất tận".
 */
import type { NguoiDung, SachDanhMuc } from "@/lib/db";
import { chuaKhongDau, chuanHoaTimKiem } from "./vietnamese.ts";

export interface TacGia {
  ten: string;
  /** Dạng đã bỏ dấu, dùng làm tham số đường dẫn cho trang tác giả. */
  tenNorm: string;
  soCuon: number;
}

export interface TheLoaiGon {
  ma: string;
  nhan: string;
}

export interface KetQuaTimKiem {
  sach: SachDanhMuc[];
  tacGia: TacGia[];
  theLoai: TheLoaiGon[];
  nguoi: NguoiDung[];
  /** Tổng số mục của cả bốn nhóm, để bên gọi biết có kết quả nào không. */
  tong: number;
}

/**
 * Danh sách tác giả rút từ danh mục, kèm số cuốn.
 *
 * Gộp theo tên đã bỏ dấu để "Nguyễn Nhật Ánh" và "Nguyen Nhat Anh" không thành
 * hai người; tên hiển thị lấy bản đầu tiên gặp, tức bản có dấu trong dữ liệu.
 */
export function gomTheoTacGia(danhMuc: SachDanhMuc[]): TacGia[] {
  const bang = new Map<string, TacGia>();
  for (const s of danhMuc) {
    const ten = s.author.trim();
    if (!ten) continue;
    const tenNorm = s.authorNorm || chuanHoaTimKiem(ten);
    const co = bang.get(tenNorm);
    if (co) co.soCuon += 1;
    else bang.set(tenNorm, { ten, tenNorm, soCuon: 1 });
  }
  return [...bang.values()].sort(
    (a, b) => b.soCuon - a.soCuon || a.ten.localeCompare(b.ten, "vi"),
  );
}

/** Mọi cuốn của một tác giả, so khớp bằng tên đã bỏ dấu. */
export function sachCuaTacGia(
  danhMuc: SachDanhMuc[],
  tenNorm: string,
): SachDanhMuc[] {
  const can = chuanHoaTimKiem(tenNorm);
  return danhMuc.filter((s) => (s.authorNorm || chuanHoaTimKiem(s.author)) === can);
}

export interface NguonTim {
  sach: SachDanhMuc[];
  nguoi: NguoiDung[];
  theLoai: TheLoaiGon[];
}

/**
 * Tìm một từ khoá trong cả bốn nhóm.
 *
 * Sách khớp ở tên xếp trước sách chỉ khớp ở tên tác giả — người gõ tên sách
 * mong thấy đúng cuốn đó ở dòng đầu, không phải cả kệ sách cùng tác giả.
 */
export function timTatCa(
  tuKhoa: string,
  nguon: NguonTim,
  gioiHan = 12,
): KetQuaTimKiem {
  const chu = tuKhoa.trim();
  if (!chu) {
    return { sach: [], tacGia: [], theLoai: [], nguoi: [], tong: 0 };
  }

  const theoTen: SachDanhMuc[] = [];
  const theoTacGia: SachDanhMuc[] = [];
  for (const s of nguon.sach) {
    if (chuaKhongDau(s.title, chu)) theoTen.push(s);
    else if (chuaKhongDau(s.author, chu)) theoTacGia.push(s);
  }
  const sach = [...theoTen, ...theoTacGia].slice(0, gioiHan);

  const tacGia = gomTheoTacGia(nguon.sach)
    .filter((t) => chuaKhongDau(t.ten, chu))
    .slice(0, gioiHan);

  const theLoai = nguon.theLoai
    .filter((t) => chuaKhongDau(t.nhan, chu) || chuaKhongDau(t.ma, chu))
    .slice(0, gioiHan);

  const nguoi = nguon.nguoi
    // Bản ghi của chính người dùng không phải một người để đi tìm.
    .filter((n) => !n.laToi && chuaKhongDau(n.ten, chu))
    .slice(0, gioiHan);

  return {
    sach,
    tacGia,
    theLoai,
    nguoi,
    tong: sach.length + tacGia.length + theLoai.length + nguoi.length,
  };
}
