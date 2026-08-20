import { db } from "@/lib/db";
import {
  bamFile,
  chonXoaBotDem,
  kiemTraCoFile,
  kiemTraHanMuc,
  LoiKhoFile,
  type MucDem,
} from "@/lib/khoFile";
import type { KhoFile } from "./types";

const khoaSoHuu = (hash: string, nguoiId: string) => `${hash}|${nguoiId}`;

async function tinhDaDung(nguoiId: string): Promise<number> {
  const ds = await db.fileSoHuu.where("nguoiId").equals(nguoiId).toArray();
  let tong = 0;
  for (const f of ds) tong += f.soByte;
  return tong;
}

/**
 * Kho file nằm trong IndexedDB của chính máy đang mở.
 *
 * Chưa có đường truyền nên "đẩy lên" ở đây chỉ là ghi vào bảng nội bộ. Điểm
 * đáng làm ngay là luật: khử trùng lặp theo chuỗi băm, đếm hạn mức, đếm số
 * người giữ. Bản chạy trên R2 sau này dùng đúng những luật đó, chỉ đổi chỗ
 * cất nội dung.
 */
export const khoFileLocal: KhoFile = {
  async day(file, tt) {
    const loiCo = kiemTraCoFile(file.size);
    if (loiCo) throw new LoiKhoFile(loiCo);

    const hash = await bamFile(file);
    const daGiu = await db.fileSoHuu.get(khoaSoHuu(hash, tt.nguoiId));
    // Giữ lại rồi thì đẩy lần nữa không tốn thêm chỗ, khỏi kiểm hạn mức.
    if (!daGiu) {
      const loiHanMuc = kiemTraHanMuc(file.size, await tinhDaDung(tt.nguoiId));
      if (loiHanMuc) throw new LoiKhoFile(loiHanMuc);
    }

    const luc = Date.now();
    await db.transaction("rw", [db.fileKho, db.fileSoHuu], async () => {
      const co = await db.fileKho.where("hash").equals(hash).count();
      if (co) {
        // Trùng nội dung: giữ nguyên bản cũ, chỉ nâng mốc dùng và cờ gốc.
        await db.fileKho.update(hash, { dungLuc: luc, goc: true });
      } else {
        await db.fileKho.put({
          hash,
          blob: file,
          soByte: file.size,
          dinhDang: tt.dinhDang,
          taoLuc: luc,
          dungLuc: luc,
          goc: true,
        });
      }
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
    await db.fileKho.update(hash, { dungLuc: Date.now() });
    return muc.blob;
  },

  async coSan(hash) {
    return (await db.fileKho.where("hash").equals(hash).count()) > 0;
  },

  async boSoHuu(hash, nguoiId) {
    await db.transaction("rw", [db.fileKho, db.fileSoHuu], async () => {
      await db.fileSoHuu.delete(khoaSoHuu(hash, nguoiId));
      const conAi = await db.fileSoHuu.where("hash").equals(hash).count();
      // Không còn ai giữ thì nội dung mới được xoá — đúng cách đếm tham chiếu
      // mà bản trên máy chủ sẽ dùng để biết lúc nào được xoá khoá trong R2.
      if (conAi === 0) await db.fileKho.delete(hash);
    });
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
    // Quét cả bảng vì Dexie không đọc riêng được vài cột. Trên máy chủ đây chỉ
    // là một câu SQL, còn ở đây hàm này chỉ chạy khi có người bấm dọn.
    const muc: MucDem[] = [];
    await db.fileKho.each((f) => {
      muc.push({
        hash: f.hash,
        soByte: f.soByte,
        dungLuc: f.dungLuc,
        goc: f.goc,
      });
    });

    const xoa = chonXoaBotDem(muc, hanMuc);
    if (xoa.length === 0) return 0;

    const co = new Map(muc.map((m) => [m.hash, m.soByte]));
    let giaiPhong = 0;
    for (const h of xoa) giaiPhong += co.get(h) ?? 0;
    await db.fileKho.bulkDelete(xoa);
    return giaiPhong;
  },
};
