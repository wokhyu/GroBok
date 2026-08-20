import { db, type DinhDangSach } from "@/lib/db";
import {
  bamFile,
  chonXoaBotDem,
  kiemTraCoFile,
  kiemTraHanMuc,
  LoiKhoFile,
  type MucDem,
} from "@/lib/khoFile";
import { KIEU_MIME, khoaSoHuu, tinhDaDung } from "./fileChung";
import type { KhoFile } from "./types";

/**
 * Kho file đặt nội dung trên Cloudflare R2.
 *
 * Trình duyệt không giữ khoá R2. Mỗi lần cần đọc hay ghi, nó xin
 * `/api/kho-file` một URL ký sống mười phút cho đúng một khoá đối tượng.
 *
 * Metadata (ai giữ file nào, hạn mức) vẫn nằm trong IndexedDB cho tới khi G13
 * dựng xong Postgres. Bảng `fileKho` lúc này gánh hai vai: metadata của mọi
 * file, và bộ đệm nội dung cho những file đã tải về.
 */

interface DapAnKy {
  url?: string;
  ok?: boolean;
  loi?: string;
}

async function xinUrl(
  viec: "day" | "tai" | "xoa",
  hash: string,
  dinhDang: DinhDangSach,
): Promise<DapAnKy> {
  const r = await fetch("/api/kho-file", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ viec, hash, dinhDang }),
  });
  const d: DapAnKy = await r.json().catch(() => ({}));
  if (!r.ok) throw new LoiKhoFile(d.loi ?? `Kho trả lỗi ${r.status}.`);
  return d;
}

export const khoFileR2: KhoFile = {
  async day(file, tt) {
    const loiCo = kiemTraCoFile(file.size);
    if (loiCo) throw new LoiKhoFile(loiCo);

    const hash = await bamFile(file);
    const daGiu = await db.fileSoHuu.get(khoaSoHuu(hash, tt.nguoiId));
    if (!daGiu) {
      const loiHanMuc = kiemTraHanMuc(file.size, await tinhDaDung(tt.nguoiId));
      if (loiHanMuc) throw new LoiKhoFile(loiHanMuc);
    }

    // Đã có người đưa đúng nội dung này lên thì thôi, khỏi tốn lượt tải lên và
    // khỏi tốn thêm chỗ trong bucket — đây chính là chỗ khử trùng lặp trả tiền.
    const daCoNoiDung = await db.fileKho.where("hash").equals(hash).count();
    if (!daCoNoiDung) {
      const { url } = await xinUrl("day", hash, tt.dinhDang);
      const len = await fetch(url!, {
        method: "PUT",
        headers: { "content-type": KIEU_MIME[tt.dinhDang] },
        body: file,
      });
      if (!len.ok) throw new LoiKhoFile(`Đẩy file lên kho hỏng (${len.status}).`);
    }

    const luc = Date.now();
    await db.transaction("rw", [db.fileKho, db.fileSoHuu], async () => {
      // `goc` để trống: nội dung thật nằm ở R2 nên bản trong máy chỉ là bộ đệm,
      // dọn đi lúc nào cũng tải lại được.
      await db.fileKho.put({
        hash,
        blob: file,
        soByte: file.size,
        dinhDang: tt.dinhDang,
        taoLuc: luc,
        dungLuc: luc,
      });
      await db.fileSoHuu.put({
        id: khoaSoHuu(hash, tt.nguoiId),
        hash,
        nguoiId: tt.nguoiId,
        ten: tt.ten,
        soByte: file.size,
        taoLuc: luc,
      });
    });
    return hash;
  },

  async tai(hash) {
    const muc = await db.fileKho.get(hash);
    if (!muc) return undefined;
    if (muc.blob) {
      await db.fileKho.update(hash, { dungLuc: Date.now() });
      return muc.blob;
    }

    const { url } = await xinUrl("tai", hash, muc.dinhDang);
    const r = await fetch(url!);
    if (!r.ok) throw new LoiKhoFile(`Tải file về hỏng (${r.status}).`);
    const blob = await r.blob();
    await db.fileKho.update(hash, { blob, dungLuc: Date.now() });
    return blob;
  },

  async coSan(hash) {
    // "Có sẵn" nghĩa là đọc được lúc mất mạng, nên phải có nội dung trong máy
    // chứ không chỉ có dòng metadata.
    const muc = await db.fileKho.get(hash);
    return !!muc?.blob;
  },

  async boSoHuu(hash, nguoiId) {
    await db.fileSoHuu.delete(khoaSoHuu(hash, nguoiId));
    const conAi = await db.fileSoHuu.where("hash").equals(hash).count();
    if (conAi > 0) return;

    const muc = await db.fileKho.get(hash);
    if (muc) {
      await xinUrl("xoa", hash, muc.dinhDang);
      await db.fileKho.delete(hash);
    }
  },

  async layCuaNguoi(nguoiId) {
    const ds = await db.fileSoHuu.where("nguoiId").equals(nguoiId).toArray();
    ds.sort((a, b) => b.taoLuc - a.taoLuc);
    return ds.map((f) => ({
      hash: f.hash,
      ten: f.ten,
      soByte: f.soByte,
      taoLuc: f.taoLuc,
    }));
  },

  async daDung(nguoiId) {
    return tinhDaDung(nguoiId);
  },

  async donDem(hanMuc) {
    // Chỉ những dòng còn giữ nội dung mới chiếm chỗ trong máy; dòng chỉ có
    // metadata thì bỏ qua. Dọn là gỡ nội dung ra, giữ lại dòng để còn biết
    // đường tải về.
    const muc: MucDem[] = [];
    const co = new Map<string, number>();
    await db.fileKho.each((f) => {
      if (!f.blob) return;
      muc.push({ hash: f.hash, soByte: f.soByte, dungLuc: f.dungLuc });
      co.set(f.hash, f.soByte);
    });

    const xoa = chonXoaBotDem(muc, hanMuc);
    let giaiPhong = 0;
    for (const h of xoa) {
      await db.fileKho.update(h, { blob: undefined });
      giaiPhong += co.get(h) ?? 0;
    }
    return giaiPhong;
  },
};
