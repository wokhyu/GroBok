import { KHO_TREN_MANG, khoFileHienTai } from "./khoFileHienTai";
import { khoLocal } from "./local";
import type { KhoDuLieu, KhoFile } from "./types";

/**
 * Kho dữ liệu đang dùng. Đổi dòng này sang bản cài đặt backend khi có server;
 * mọi nơi khác trong app import `kho` nên không cần sửa theo.
 */
export const kho: KhoDuLieu = khoLocal;

/** Kho file nhị phân; xem `khoFileHienTai.ts` để biết cách chọn. */
export const khoFile: KhoFile = khoFileHienTai;

export { KHO_TREN_MANG };

export type { KhoDuLieu, KhoFile };
