import { khoFileLocal } from "./fileLocal";
import { khoLocal } from "./local";
import type { KhoDuLieu, KhoFile } from "./types";

/**
 * Kho dữ liệu đang dùng. Đổi dòng này sang bản cài đặt backend khi có server;
 * mọi nơi khác trong app import `kho` nên không cần sửa theo.
 */
export const kho: KhoDuLieu = khoLocal;

/**
 * Kho file nhị phân. Đổi riêng dòng này khi chuyển file sách sang kho đối
 * tượng — metadata ở trên và file ở đây không buộc phải đổi cùng lúc.
 */
export const khoFile: KhoFile = khoFileLocal;

export type { KhoDuLieu, KhoFile };
