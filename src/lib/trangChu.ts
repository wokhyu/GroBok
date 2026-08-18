/**
 * Vài quy tắc nhỏ của trang chủ, tách ra khỏi React để kiểm thử được.
 */
import type { MucGiaSach } from "@/lib/db";

/** Lời chào theo giờ trong ngày. */
export function loiChao(gio: number): string {
  if (gio < 5) return "Khuya rồi";
  if (gio < 11) return "Chào buổi sáng";
  if (gio < 14) return "Chào buổi trưa";
  if (gio < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

/**
 * Tâm trạng gợi ý sẵn theo giờ.
 *
 * Đề nghị "Trước khi ngủ" lúc mười giờ đêm thì trúng hơn là hỏi trống không,
 * còn giữa trưa mà gợi ý đọc sách ru ngủ thì hỏng.
 */
export function tamTrangTheoGio(gio: number): string[] {
  if (gio >= 21 || gio < 5) return ["truoc-khi-ngu", "can-tinh-lang", "buon"];
  if (gio < 11) return ["can-dong-luc", "to-mo", "muon-hieu-minh"];
  if (gio < 18) return ["to-mo", "muon-cuoi", "can-dong-luc"];
  return ["hoai-niem", "can-tinh-lang", "muon-hieu-minh"];
}

/**
 * Sách để tiếp tục đọc: đang đọc dở lên trước, cuốn vừa động vào gần nhất đứng đầu.
 */
export function sapXepDangDoc(muc: MucGiaSach[], soLuong = 6): MucGiaSach[] {
  return muc
    .filter((m) => m.trangThai === "dang-doc")
    .sort((a, b) => b.capNhatLuc - a.capNhatLuc)
    .slice(0, soLuong);
}
