import { moTaDungLuong } from "./chiaSe.ts";
import type { DinhDangSach } from "@/lib/db";

/**
 * Luật của kho file dùng chung: băm nội dung, hạn mức, dọn bộ đệm.
 *
 * Tách khỏi tầng lưu trữ để cùng một bộ luật chạy được cho cả kho trong máy
 * (IndexedDB) lẫn kho trên máy chủ sau này. Khoá của mỗi file là chuỗi băm
 * SHA-256 của chính nội dung, nên hai người tải lên cùng một cuốn sẽ ra cùng
 * một khoá và kho chỉ giữ đúng một bản.
 */

/** Chặn từng file: EPUB thường 1–5MB, chỉ PDF scan mới vượt mức này. */
export const CO_FILE_TOI_DA = 50 * 1024 * 1024;

/** Mỗi người được chiếm bấy nhiêu trong kho chung. */
export const HAN_MUC_MOI_NGUOI = 2 * 1024 * 1024 * 1024;

/** Bộ đệm file tải về giữ tối đa bấy nhiêu rồi mới dọn bản cũ nhất. */
export const HAN_MUC_DEM = 500 * 1024 * 1024;

/** Lỗi người dùng cần đọc được, tách khỏi lỗi kỹ thuật của tầng lưu trữ. */
export class LoiKhoFile extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LoiKhoFile";
  }
}

/**
 * Băm nội dung thành chuỗi hex 64 ký tự.
 *
 * `crypto.subtle` không băm theo dòng chảy được nên cả file phải nằm trong bộ
 * nhớ một lúc — chấp nhận được vì `CO_FILE_TOI_DA` đã chặn ở 50MB.
 */
export async function bamNoiDung(du: BufferSource): Promise<string> {
  const bam = await crypto.subtle.digest("SHA-256", du);
  return Array.from(new Uint8Array(bam))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function bamFile(file: Blob): Promise<string> {
  return bamNoiDung(await file.arrayBuffer());
}

/**
 * Khoá của file trong kho đối tượng.
 *
 * Cắt hai ký tự đầu ra thành thư mục để một tiền tố không phình lên hàng trăm
 * nghìn khoá — lúc cần xem hoặc dọn thủ công mới còn duyệt nổi.
 */
export function duongDanKho(hash: string, dinhDang: DinhDangSach): string {
  return `sach/${hash.slice(0, 2)}/${hash}.${dinhDang}`;
}

/** Trả về câu báo lỗi, hoặc `null` khi file nhận được. */
export function kiemTraCoFile(soByte: number): string | null {
  if (soByte <= 0) return "File rỗng, không có gì để chia sẻ.";
  if (soByte > CO_FILE_TOI_DA) {
    return `File nặng ${moTaDungLuong(soByte)}, quá mức ${moTaDungLuong(CO_FILE_TOI_DA)} cho mỗi file.`;
  }
  return null;
}

/** Trả về câu báo lỗi, hoặc `null` khi còn đủ chỗ. */
export function kiemTraHanMuc(
  soByte: number,
  daDung: number,
  hanMuc = HAN_MUC_MOI_NGUOI,
): string | null {
  if (daDung + soByte <= hanMuc) return null;
  return `Hết chỗ: bạn đã dùng ${moTaDungLuong(daDung)} trên ${moTaDungLuong(hanMuc)}. Ngừng chia sẻ bớt vài cuốn rồi thử lại.`;
}

/** 0..1, để vẽ thanh hạn mức. */
export function tiLeHanMuc(daDung: number, hanMuc = HAN_MUC_MOI_NGUOI): number {
  if (hanMuc <= 0) return 1;
  return Math.min(1, Math.max(0, daDung / hanMuc));
}

export interface MucDem {
  hash: string;
  soByte: number;
  /** Lần cuối file được đọc; bản lâu không đụng tới bị dọn trước. */
  dungLuc: number;
  /** Bản gốc của chính máy này, không phải bản tải về — xoá là mất luôn. */
  goc?: boolean;
}

/**
 * Chọn những bản cần dọn để bộ đệm tụt xuống dưới hạn mức.
 *
 * Chỉ đụng tới bản tải về: bản gốc do chính người dùng đưa vào là nguồn duy
 * nhất, dọn đi thì không tải lại được từ đâu cả.
 */
export function chonXoaBotDem(muc: MucDem[], hanMuc = HAN_MUC_DEM): string[] {
  let tong = 0;
  for (const m of muc) tong += m.soByte;
  if (tong <= hanMuc) return [];

  const xoaDuoc = muc
    .filter((m) => !m.goc)
    .sort((a, b) => a.dungLuc - b.dungLuc);

  const xoa: string[] = [];
  for (const m of xoaDuoc) {
    if (tong <= hanMuc) break;
    xoa.push(m.hash);
    tong -= m.soByte;
  }
  return xoa;
}
