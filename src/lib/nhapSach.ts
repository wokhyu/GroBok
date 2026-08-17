import type { Book, DinhDangSach } from "@/lib/db";
import { bocTenFile, docMetadataEpub } from "@/lib/epub";
import { kho } from "@/lib/repo";
import { boDau } from "@/lib/vietnamese";

export class LoiNhapSach extends Error {}

/** Chừa lại một khoảng trống thay vì dùng cạn quota rồi vỡ giữa chừng. */
const DU_PHONG_BYTE = 20 * 1024 * 1024;

function nhanDangDinhDang(tenFile: string, mime: string): DinhDangSach | null {
  if (/\.epub$/i.test(tenFile) || mime === "application/epub+zip") return "epub";
  if (/\.pdf$/i.test(tenFile) || mime === "application/pdf") return "pdf";
  return null;
}

/**
 * Kiểm tra dung lượng trống trước khi ghi.
 *
 * IndexedDB ném QuotaExceededError giữa lúc ghi, lúc đó sách đã vào một nửa và
 * thông báo lỗi thì khó hiểu. Hỏi trước để báo cho người dùng bằng tiếng người.
 */
async function kiemTraDungLuong(kichThuoc: number): Promise<void> {
  if (!navigator.storage?.estimate) return;

  const { quota, usage } = await navigator.storage.estimate();
  if (quota == null || usage == null) return;

  if (usage + kichThuoc + DU_PHONG_BYTE > quota) {
    const conLai = Math.max(0, quota - usage) / (1024 * 1024);
    throw new LoiNhapSach(
      `Không đủ dung lượng trống trên trình duyệt (còn khoảng ${conLai.toFixed(0)} MB). ` +
        "Hãy xoá bớt sách cũ rồi thử lại.",
    );
  }
}

/** Nhập một file sách vào thư viện, trả về bản ghi vừa tạo. */
export async function nhapSach(file: File): Promise<Book> {
  const format = nhanDangDinhDang(file.name, file.type);
  if (!format) {
    throw new LoiNhapSach(
      `"${file.name}" không phải EPUB hay PDF nên chưa mở được.`,
    );
  }

  await kiemTraDungLuong(file.size);

  let title = bocTenFile(file.name);
  let author = "";
  let cover: Blob | undefined;

  if (format === "epub") {
    const meta = await docMetadataEpub(file, file.name);
    title = meta.title || title;
    author = meta.author;
    cover = meta.cover;
  } else {
    const meta = await import("@/lib/pdf").then((m) =>
      m.docMetadataPdf(file, file.name),
    );
    title = meta.title || title;
    author = meta.author;
    cover = meta.cover;
  }

  const sach: Book = {
    id: crypto.randomUUID(),
    title,
    author,
    titleNorm: boDau(title),
    authorNorm: boDau(author),
    format,
    file,
    cover,
    addedAt: Date.now(),
  };

  try {
    await kho.themSach(sach);
  } catch (e) {
    if (e instanceof Error && e.name === "QuotaExceededError") {
      throw new LoiNhapSach(
        "Trình duyệt đã hết dung lượng lưu trữ. Hãy xoá bớt sách cũ rồi thử lại.",
      );
    }
    throw e;
  }

  return sach;
}
