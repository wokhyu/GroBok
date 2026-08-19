/**
 * Xử lý ảnh đính kèm bài đăng — phần tính toán thuần.
 *
 * Việc vẽ lại ảnh phải dùng canvas nên nằm ở `ChonAnh.tsx`; ở đây chỉ có phần
 * quyết định kích thước và kiểm tra tệp, để kiểm thử được bằng `node --test`.
 */

/** Cạnh dài tối đa sau khi thu nhỏ. Đủ nét trên màn hình 3x mà vẫn nhẹ. */
export const CANH_TOI_DA = 1600;

/** Ảnh gốc nặng hơn mức này thì từ chối ngay, khỏi mất công giải mã. */
export const DUNG_LUONG_TOI_DA = 20 * 1024 * 1024;

/** Số ảnh tối đa cho một bài đăng. */
export const SO_ANH_TOI_DA = 8;

export const KIEU_ANH_NHAN = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
];

export interface KichThuoc {
  rong: number;
  cao: number;
}

/**
 * Kích thước sau khi thu nhỏ, giữ nguyên tỉ lệ.
 *
 * Ảnh vốn đã nhỏ hơn ngưỡng thì trả lại y nguyên: phóng to lên cho đủ 1600px
 * chỉ làm ảnh mờ và tệp nặng thêm.
 */
export function kichThuocMoi(
  rong: number,
  cao: number,
  canhToiDa: number = CANH_TOI_DA,
): KichThuoc {
  if (rong <= 0 || cao <= 0) return { rong: 0, cao: 0 };

  const canhDai = Math.max(rong, cao);
  if (canhDai <= canhToiDa) return { rong, cao };

  const ti = canhToiDa / canhDai;
  return {
    // Làm tròn lên để cạnh ngắn của ảnh rất dẹt không rơi về 0.
    rong: Math.max(1, Math.round(rong * ti)),
    cao: Math.max(1, Math.round(cao * ti)),
  };
}

/** Trả về câu báo lỗi, hoặc `null` khi tệp dùng được. */
export function kiemTraTepAnh(
  kieu: string,
  dungLuong: number,
): string | null {
  if (!KIEU_ANH_NHAN.includes(kieu)) {
    return "Chỉ nhận ảnh JPG, PNG, WebP, GIF hoặc AVIF.";
  }
  if (dungLuong > DUNG_LUONG_TOI_DA) {
    const mb = Math.round(DUNG_LUONG_TOI_DA / 1024 / 1024);
    return `Ảnh nặng quá ${mb}MB, chọn ảnh nhỏ hơn.`;
  }
  return null;
}

/** Còn nhận thêm được bao nhiêu ảnh nữa. */
export function conNhanThem(dangCo: number): number {
  return Math.max(0, SO_ANH_TOI_DA - dangCo);
}

/**
 * Số cột hợp lý cho lưới ảnh trong một thẻ bài đăng.
 *
 * Một ảnh thì để tràn hết bề ngang; hai ảnh chia đôi; từ ba trở lên xếp ba cột
 * cho giống lưới ảnh của các mạng xã hội quen thuộc.
 */
export function soCotLuoi(soAnh: number): number {
  if (soAnh <= 1) return 1;
  if (soAnh === 2 || soAnh === 4) return 2;
  return 3;
}
