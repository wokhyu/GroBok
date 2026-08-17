import { khoLocal } from "./local";
import type { KhoDuLieu } from "./types";

/**
 * Kho dữ liệu đang dùng. Đổi dòng này sang bản cài đặt backend khi có server;
 * mọi nơi khác trong app import `kho` nên không cần sửa theo.
 */
export const kho: KhoDuLieu = khoLocal;

export type { KhoDuLieu };
