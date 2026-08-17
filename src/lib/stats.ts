import type { ReadingSession } from "@/lib/db";

/** Số giây tối thiểu trong một ngày để ngày đó được tính là "đã đọc". */
export const NGUONG_NGAY_DOC = 60;

/**
 * Ngày địa phương dạng 'YYYY-MM-DD'.
 *
 * Cố tình không dùng toISOString(): hàm đó trả về giờ UTC, ở Việt Nam (UTC+7)
 * sẽ khiến mọi lần đọc trước 7 giờ sáng bị tính sang ngày hôm trước và làm
 * streak đứt oan.
 */
export function ngayDiaPhuong(d: Date = new Date()): string {
  const nam = d.getFullYear();
  const thang = String(d.getMonth() + 1).padStart(2, "0");
  const ngay = String(d.getDate()).padStart(2, "0");
  return `${nam}-${thang}-${ngay}`;
}

/** Cộng thêm (hoặc trừ đi, nếu số âm) một số ngày vào chuỗi 'YYYY-MM-DD'. */
export function congNgay(ngay: string, soNgay: number): string {
  const [y, m, d] = ngay.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + soNgay);
  return ngayDiaPhuong(dt);
}

/** Gộp tổng số giây đọc theo từng ngày. */
export function gopTheoNgay(phien: ReadingSession[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const p of phien) {
    map.set(p.date, (map.get(p.date) ?? 0) + p.seconds);
  }
  return map;
}

/**
 * Số ngày đọc liên tiếp tính đến hiện tại.
 *
 * Nếu hôm nay chưa đọc thì bắt đầu đếm từ hôm qua, để streak không hiển thị
 * đứt ngay từ sáng sớm khi người dùng chưa kịp mở sách.
 */
export function tinhStreak(
  theoNgay: Map<string, number>,
  homNay = ngayDiaPhuong(),
): number {
  const daDoc = (ngay: string) => (theoNgay.get(ngay) ?? 0) >= NGUONG_NGAY_DOC;

  let moc = homNay;
  if (!daDoc(moc)) {
    moc = congNgay(homNay, -1);
    if (!daDoc(moc)) return 0;
  }

  let streak = 0;
  while (daDoc(moc)) {
    streak++;
    moc = congNgay(moc, -1);
  }
  return streak;
}

/** Streak dài nhất từng đạt được. */
export function streakDaiNhat(theoNgay: Map<string, number>): number {
  const ngayDaDoc = Array.from(theoNgay.entries())
    .filter(([, giay]) => giay >= NGUONG_NGAY_DOC)
    .map(([ngay]) => ngay)
    .sort();

  let dai = 0;
  let hienTai = 0;
  let truoc: string | null = null;

  for (const ngay of ngayDaDoc) {
    hienTai = truoc && congNgay(truoc, 1) === ngay ? hienTai + 1 : 1;
    dai = Math.max(dai, hienTai);
    truoc = ngay;
  }
  return dai;
}

export interface MucNgay {
  date: string;
  /** Nhãn ngắn hiển thị trên trục biểu đồ, ví dụ "17/8". */
  nhan: string;
  phut: number;
}

/** Dãy `soNgay` ngày gần nhất, ngày không đọc vẫn có mặt với giá trị 0. */
export function dayNgayGanNhat(
  theoNgay: Map<string, number>,
  soNgay: number,
  homNay = ngayDiaPhuong(),
): MucNgay[] {
  const ket: MucNgay[] = [];
  for (let i = soNgay - 1; i >= 0; i--) {
    const date = congNgay(homNay, -i);
    const [, m, d] = date.split("-");
    ket.push({
      date,
      nhan: `${Number(d)}/${Number(m)}`,
      phut: Math.round(((theoNgay.get(date) ?? 0) / 60) * 10) / 10,
    });
  }
  return ket;
}

/** "1 giờ 5 phút", "12 phút", "40 giây". */
export function dinhDangThoiLuong(giay: number): string {
  if (giay < 60) return `${Math.round(giay)} giây`;
  const phut = Math.round(giay / 60);
  if (phut < 60) return `${phut} phút`;
  const gio = Math.floor(phut / 60);
  const du = phut % 60;
  return du ? `${gio} giờ ${du} phút` : `${gio} giờ`;
}
