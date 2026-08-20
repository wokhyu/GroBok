import { db } from "@/lib/db";

/** Khoá của một dòng sở hữu; ghép sẵn để khỏi cần khoá phức hợp trong Dexie. */
export const khoaSoHuu = (hash: string, nguoiId: string) => `${hash}|${nguoiId}`;

/** Tổng số byte một người đang chiếm trong kho. */
export async function tinhDaDung(nguoiId: string): Promise<number> {
  const ds = await db.fileSoHuu.where("nguoiId").equals(nguoiId).toArray();
  let tong = 0;
  for (const f of ds) tong += f.soByte;
  return tong;
}

/** Kiểu MIME gửi kèm khi đẩy file lên kho đối tượng. */
export const KIEU_MIME = {
  epub: "application/epub+zip",
  pdf: "application/pdf",
} as const;
