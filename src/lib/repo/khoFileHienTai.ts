import { khoFileLocal } from "./fileLocal";
import { khoFileR2 } from "./fileR2";
import type { KhoFile } from "./types";

/**
 * Kho file đang dùng, chọn bằng `NEXT_PUBLIC_KHO` trong `.env.local`.
 *
 * `mang` đặt nội dung file trên Cloudflare R2 và giữ metadata trong máy cho tới
 * khi G13 xong; bỏ trống hoặc `local` thì mọi thứ nằm nguyên trong máy như cũ.
 *
 * Để riêng ra một file thay vì khai trong `index.ts` để `local.ts` dùng được mà
 * không tạo vòng import.
 */
export const khoFileHienTai: KhoFile =
  process.env.NEXT_PUBLIC_KHO === "mang" ? khoFileR2 : khoFileLocal;

/** Đúng khi kho nội dung nằm trên mạng — dùng để nói thật với người dùng file đi đâu. */
export const KHO_TREN_MANG = process.env.NEXT_PUBLIC_KHO === "mang";
