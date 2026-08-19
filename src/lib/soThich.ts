/**
 * Phân tích sở thích đọc: thể loại nào chiếm bao nhiêu, hay đọc ai, sách dài
 * hay ngắn, tự chấm mấy sao, tháng này so với tháng trước.
 *
 * Hàm thuần, không chạm React và Dexie. Chỉ tính trên sách trong danh mục dựng
 * sẵn vì file người dùng tự tải lên không có thể loại lẫn số trang.
 */
import type { MucGiaSach, ReadingSession, SachDanhMuc } from "@/lib/db";
import { congNgay, ngayDiaPhuong } from "./stats.ts";

export interface PhanTheoNhom {
  ma: string;
  /** Số cuốn thuộc nhóm này. */
  soCuon: number;
  /** 0..1 trên tổng số lượt tính, không phải trên số cuốn. */
  tiLe: number;
}

export interface SoSanhThang {
  thangNay: number;
  thangTruoc: number;
  /** Chênh lệch phút, âm là tháng này đọc ít hơn. */
  chenhLech: number;
}

export interface PhanTichSoThich {
  /** Số cuốn trên giá có mặt trong danh mục, tức số cuốn phân tích được. */
  soCuon: number;
  theLoai: PhanTheoNhom[];
  tacGia: PhanTheoNhom[];
  /** Số trang trung bình, làm tròn; 0 khi không cuốn nào ghi số trang. */
  soTrangTrungBinh: number;
  /** Điểm tự chấm trung bình, một chữ số thập phân; 0 khi chưa chấm cuốn nào. */
  diemTrungBinh: number;
  /** Số cuốn theo mức sao 1..5, chỉ số 0 ứng với một sao. */
  phanBoDiem: number[];
  phutTheoThang: SoSanhThang;
}

/**
 * Gom giá sách theo thể loại và tác giả.
 *
 * Một cuốn nhiều thể loại thì tính vào từng thể loại, nên tổng `soCuon` của các
 * nhóm lớn hơn số cuốn thật; `tiLe` vì vậy chia cho tổng lượt tính chứ không
 * chia cho số cuốn, để cộng lại vẫn đúng 100%.
 */
export function phanTichSoThich(
  muc: MucGiaSach[],
  danhMuc: SachDanhMuc[],
  phien: ReadingSession[],
  homNay: string = ngayDiaPhuong(),
): PhanTichSoThich {
  const bang = new Map(danhMuc.map((s) => [`dm:${s.id}`, s]));

  const demTheLoai = new Map<string, number>();
  const demTacGia = new Map<string, number>();
  let tongTrang = 0;
  let soCuonCoTrang = 0;
  let tongDiem = 0;
  let soCuonCoDiem = 0;
  const phanBoDiem = [0, 0, 0, 0, 0];
  let soCuon = 0;

  for (const m of muc) {
    const s = bang.get(m.id);
    if (!s) continue;
    soCuon += 1;

    for (const t of s.theLoai) demTheLoai.set(t, (demTheLoai.get(t) ?? 0) + 1);
    if (s.author) demTacGia.set(s.author, (demTacGia.get(s.author) ?? 0) + 1);

    if (s.soTrang) {
      tongTrang += s.soTrang;
      soCuonCoTrang += 1;
    }
    if (m.diem && m.diem >= 1 && m.diem <= 5) {
      tongDiem += m.diem;
      soCuonCoDiem += 1;
      phanBoDiem[m.diem - 1] += 1;
    }
  }

  return {
    soCuon,
    theLoai: xepNhom(demTheLoai),
    tacGia: xepNhom(demTacGia),
    soTrangTrungBinh: soCuonCoTrang ? Math.round(tongTrang / soCuonCoTrang) : 0,
    diemTrungBinh: soCuonCoDiem
      ? Math.round((tongDiem / soCuonCoDiem) * 10) / 10
      : 0,
    phanBoDiem,
    phutTheoThang: soSanhThang(phien, homNay),
  };
}

function xepNhom(dem: Map<string, number>): PhanTheoNhom[] {
  const tong = [...dem.values()].reduce((t, n) => t + n, 0);
  return [...dem.entries()]
    .map(([ma, soCuon]) => ({
      ma,
      soCuon,
      tiLe: tong ? soCuon / tong : 0,
    }))
    .sort((a, b) => b.soCuon - a.soCuon || a.ma.localeCompare(b.ma, "vi"));
}

/**
 * Số phút đọc của 30 ngày gần nhất so với 30 ngày trước đó.
 *
 * Dùng cửa sổ 30 ngày chứ không dùng tháng theo lịch: ngày mùng một mà so
 * tháng thì con số tụt về gần bằng không, nhìn như vừa bỏ đọc.
 */
export function soSanhThang(
  phien: ReadingSession[],
  homNay: string = ngayDiaPhuong(),
): SoSanhThang {
  const dauKyNay = congNgay(homNay, -29);
  const dauKyTruoc = congNgay(homNay, -59);

  let nay = 0;
  let truoc = 0;
  for (const p of phien) {
    if (p.date >= dauKyNay && p.date <= homNay) nay += p.seconds;
    else if (p.date >= dauKyTruoc && p.date < dauKyNay) truoc += p.seconds;
  }

  const thangNay = Math.floor(nay / 60);
  const thangTruoc = Math.floor(truoc / 60);
  return { thangNay, thangTruoc, chenhLech: thangNay - thangTruoc };
}

/**
 * Vài câu nhận xét bằng lời cho trang phân tích.
 *
 * Chưa đủ dữ liệu thì nói thẳng là chưa đủ, không bịa ra kết luận từ hai cuốn.
 */
export function nhanXetSoThich(
  pt: PhanTichSoThich,
  tenTheLoai: (ma: string) => string,
): string[] {
  if (pt.soCuon === 0) {
    return [
      "Giá sách chưa có cuốn nào trong danh mục dựng sẵn nên chưa phân tích được. Thêm vài cuốn ở trang Khám phá rồi quay lại.",
    ];
  }

  const cau: string[] = [];

  const dan = pt.theLoai[0];
  if (dan) {
    cau.push(
      `${tenTheLoai(dan.ma)} chiếm ${Math.round(dan.tiLe * 100)}% giá sách của bạn, ${dan.soCuon} cuốn.`,
    );
  }
  if (pt.theLoai.length >= 4) {
    cau.push(`Bạn đọc rải qua ${pt.theLoai.length} thể loại khác nhau.`);
  }

  const tacGia = pt.tacGia[0];
  if (tacGia && tacGia.soCuon > 1) {
    cau.push(`${tacGia.ma} là người bạn đọc nhiều nhất: ${tacGia.soCuon} cuốn.`);
  }

  if (pt.soTrangTrungBinh > 0) {
    cau.push(
      pt.soTrangTrungBinh >= 400
        ? `Sách bạn chọn dày, trung bình ${pt.soTrangTrungBinh} trang một cuốn.`
        : `Trung bình mỗi cuốn ${pt.soTrangTrungBinh} trang.`,
    );
  }

  if (pt.diemTrungBinh > 0) {
    cau.push(
      pt.diemTrungBinh >= 4.5
        ? `Bạn chấm rất rộng tay: trung bình ${pt.diemTrungBinh} sao.`
        : `Điểm bạn tự chấm trung bình ${pt.diemTrungBinh} sao.`,
    );
  }

  const { thangNay, thangTruoc, chenhLech } = pt.phutTheoThang;
  if (thangNay > 0 || thangTruoc > 0) {
    cau.push(
      chenhLech >= 0
        ? `Ba mươi ngày qua bạn đọc ${thangNay} phút, hơn kỳ trước ${chenhLech} phút.`
        : `Ba mươi ngày qua bạn đọc ${thangNay} phút, ít hơn kỳ trước ${-chenhLech} phút.`,
    );
  }

  return cau;
}
