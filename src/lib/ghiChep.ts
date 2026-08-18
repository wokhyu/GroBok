/** Tên hiển thị cho các kiểu ghi chép và bài đăng. */
import type { KieuGhiChep } from "@/lib/db";

export type KieuBaiDang = KieuGhiChep | "chia-se";

const NHAN: Record<KieuBaiDang, string> = {
  "trich-doan": "Trích đoạn",
  "cam-nhan": "Cảm nhận",
  "mot-dong": "Một dòng",
  "chia-se": "Chia sẻ",
};

export function nhanKieu(kieu: KieuBaiDang): string {
  return NHAN[kieu] ?? kieu;
}
