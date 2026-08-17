import { db, type SachRef } from "@/lib/db";

/**
 * Một cuốn sách sau khi đã gom về hình dạng chung để hiển thị.
 *
 * Sách trong app đến từ hai nơi: file EPUB/PDF người dùng tự tải lên, và danh
 * mục dựng sẵn. Giao diện không nên phải biết cuốn đang vẽ thuộc nguồn nào, nên
 * mọi component hiển thị đều nhận kiểu này.
 */
export interface SachHienThi {
  ref: SachRef;
  title: string;
  author: string;
  moTa?: string;
  theLoai: string[];
  cover?: Blob;
  /** Đúng khi đây là file người dùng tải lên, tức là mở được bằng trình đọc. */
  moDuoc: boolean;
  /** Id thô, không kèm tiền tố. Dùng để dựng link `/doc/<id>` hoặc `/sach/<id>`. */
  id: string;
}

export function refLocal(id: string): SachRef {
  return `local:${id}`;
}

export function refDanhMuc(id: string): SachRef {
  return `dm:${id}`;
}

export function tachRef(ref: SachRef): { nguon: "local" | "dm"; id: string } {
  const viTri = ref.indexOf(":");
  if (viTri < 0) return { nguon: "dm", id: ref };
  const nguon = ref.slice(0, viTri);
  return { nguon: nguon === "local" ? "local" : "dm", id: ref.slice(viTri + 1) };
}

/** Đường dẫn hợp lý nhất cho một cuốn: file thì mở trình đọc, danh mục thì xem chi tiết. */
export function duongDanSach(sach: SachHienThi): string {
  return sach.moDuoc ? `/doc/${sach.id}` : `/sach/${sach.id}`;
}

export async function taiSach(ref: SachRef): Promise<SachHienThi | undefined> {
  const { nguon, id } = tachRef(ref);

  if (nguon === "local") {
    const s = await db.books.get(id);
    if (!s) return undefined;
    return {
      ref,
      id,
      title: s.title,
      author: s.author,
      theLoai: [],
      cover: s.cover,
      moDuoc: true,
    };
  }

  const s = await db.sachDanhMuc.get(id);
  if (!s) return undefined;
  return {
    ref,
    id,
    title: s.title,
    author: s.author,
    moTa: s.moTa,
    theLoai: s.theLoai,
    moDuoc: false,
  };
}

/**
 * Tải nhiều cuốn cùng lúc.
 *
 * Bảng tin và giá sách hay phải vẽ vài chục cuốn một lúc; gọi `taiSach` trong
 * vòng lặp sẽ thành vài chục lượt truy vấn IndexedDB nối đuôi nhau.
 */
export async function taiNhieuSach(
  refs: SachRef[],
): Promise<Map<SachRef, SachHienThi>> {
  const duyNhat = Array.from(new Set(refs));
  const idLocal: string[] = [];
  const idDanhMuc: string[] = [];

  for (const ref of duyNhat) {
    const { nguon, id } = tachRef(ref);
    if (nguon === "local") idLocal.push(id);
    else idDanhMuc.push(id);
  }

  const [dsLocal, dsDanhMuc] = await Promise.all([
    idLocal.length ? db.books.bulkGet(idLocal) : Promise.resolve([]),
    idDanhMuc.length ? db.sachDanhMuc.bulkGet(idDanhMuc) : Promise.resolve([]),
  ]);

  const ketQua = new Map<SachRef, SachHienThi>();

  for (const s of dsLocal) {
    if (!s) continue;
    ketQua.set(refLocal(s.id), {
      ref: refLocal(s.id),
      id: s.id,
      title: s.title,
      author: s.author,
      theLoai: [],
      cover: s.cover,
      moDuoc: true,
    });
  }

  for (const s of dsDanhMuc) {
    if (!s) continue;
    ketQua.set(refDanhMuc(s.id), {
      ref: refDanhMuc(s.id),
      id: s.id,
      title: s.title,
      author: s.author,
      moTa: s.moTa,
      theLoai: s.theLoai,
      moDuoc: false,
    });
  }

  return ketQua;
}
