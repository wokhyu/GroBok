/**
 * Mô tả mốc thời gian theo lối nói thường ngày: "12 phút trước", "3 ngày trước".
 *
 * Dữ liệu mẫu được nạp với mốc tính lùi từ lúc mở app lần đầu, nên bảng tin lúc
 * nào cũng phải đọc ra như vừa mới có người đăng.
 */
const PHUT = 60_000;
const GIO = 60 * PHUT;
const NGAY = 24 * GIO;

export function moTaThoiGian(moc: number, bayGio: number = Date.now()): string {
  const cach = bayGio - moc;

  if (cach < 0) return "vừa xong";
  if (cach < PHUT) return "vừa xong";
  if (cach < GIO) return `${Math.floor(cach / PHUT)} phút trước`;
  if (cach < NGAY) return `${Math.floor(cach / GIO)} giờ trước`;
  if (cach < 7 * NGAY) return `${Math.floor(cach / NGAY)} ngày trước`;

  const d = new Date(moc);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}
