/**
 * Nền chuyển sắc sinh từ một chuỗi.
 *
 * Câu lạc bộ, thử thách và thẻ gợi ý trong app chưa có ảnh bìa thật, và app
 * cũng không được mượn ảnh của ứng dụng khác. Thay vì để một ô xám giống hệt
 * nhau ở mọi chỗ, mỗi tên tự sinh một cặp màu riêng — cùng lối với `Avatar` và
 * `BiaSach`, nhưng ra dải màu chứ không ra màu phẳng.
 */

/** Băm chuỗi thành số nguyên dương ổn định giữa các lần chạy. */
function bam(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Sắc độ 0..359 của một chuỗi. */
export function sacDo(s: string): number {
  return bam(s) % 360;
}

/**
 * Chuỗi CSS đặt thẳng vào `background`.
 *
 * `dam` cho nền có chữ trắng đè lên (ảnh bìa, thẻ curation); `nhat` cho ô nhỏ
 * đứng cạnh chữ đen.
 */
export function chuyenSac(s: string, kieu: "dam" | "nhat" = "dam"): string {
  const h = sacDo(s);
  const h2 = (h + 38) % 360;
  return kieu === "dam"
    ? `linear-gradient(135deg, hsl(${h} 58% 46%), hsl(${h2} 62% 32%))`
    : `linear-gradient(135deg, hsl(${h} 62% 88%), hsl(${h2} 58% 78%))`;
}
