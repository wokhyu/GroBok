import { CAI_DAT_MAC_DINH, db, TOI, type Settings } from "@/lib/db";
import { chuaKhongDau } from "@/lib/vietnamese";
import type { KhoDuLieu } from "./types";

/** Bản cài đặt lưu hoàn toàn trên máy người dùng, dùng IndexedDB qua Dexie. */
export const khoLocal: KhoDuLieu = {
  async themSach(sach) {
    await db.books.add(sach);
    return sach.id;
  },

  async layDanhSachSach() {
    return db.books.orderBy("addedAt").reverse().toArray();
  },

  async laySach(id) {
    return db.books.get(id);
  },

  async xoaSach(id) {
    await db.transaction(
      "rw",
      [db.books, db.progress, db.sessions, db.bookmarks],
      async () => {
        await db.books.delete(id);
        await db.progress.delete(id);
        await db.sessions.where("bookId").equals(id).delete();
        await db.bookmarks.where("bookId").equals(id).delete();
      },
    );
  },

  async danhDauVuaMo(id) {
    await db.books.update(id, { lastOpenedAt: Date.now() });
  },

  async luuTienDo(tienDo) {
    await db.progress.put(tienDo);
  },

  async layTienDo(bookId) {
    return db.progress.get(bookId);
  },

  async layTatCaTienDo() {
    return db.progress.toArray();
  },

  async ghiPhienDoc(phien) {
    await db.sessions.add(phien);
  },

  async layPhienDoc(tuNgay) {
    if (!tuNgay) return db.sessions.toArray();
    return db.sessions.where("date").aboveOrEqual(tuNgay).toArray();
  },

  async themBookmark(bm) {
    await db.bookmarks.add(bm);
  },

  async layBookmark(bookId) {
    const ds = await db.bookmarks.where("bookId").equals(bookId).toArray();
    return ds.sort((a, b) => a.createdAt - b.createdAt);
  },

  async xoaBookmark(id) {
    await db.bookmarks.delete(id);
  },

  async layCaiDat() {
    const luu = await db.settings.get("singleton");
    // Trộn với mặc định để cài đặt cũ vẫn dùng được sau khi thêm trường mới.
    return { ...CAI_DAT_MAC_DINH, ...luu, id: "singleton" } as Settings;
  },

  async luuCaiDat(caiDat) {
    await db.settings.put({ ...caiDat, id: "singleton" });
  },

  async layDanhMuc() {
    return db.sachDanhMuc.toArray();
  },

  async laySachDanhMuc(id) {
    return db.sachDanhMuc.get(id);
  },

  async timSachDanhMuc(tuKhoa, theLoai) {
    // Danh mục chỉ vài chục cuốn nên lọc trong bộ nhớ. Index không giúp được ở
    // đây: tìm không dấu là so khớp một phần chuỗi, Dexie chỉ lọc theo tiền tố.
    const tatCa = theLoai
      ? await db.sachDanhMuc.where("theLoai").equals(theLoai).toArray()
      : await db.sachDanhMuc.toArray();

    const kq = tuKhoa.trim()
      ? tatCa.filter(
          (s) => chuaKhongDau(s.title, tuKhoa) || chuaKhongDau(s.author, tuKhoa),
        )
      : tatCa;

    return kq.sort((a, b) => (b.luotDanhGia ?? 0) - (a.luotDanhGia ?? 0));
  },

  async layGiaSach() {
    return db.giaSach.orderBy("createdAt").toArray();
  },

  async themGiaSach(gia) {
    await db.giaSach.put(gia);
  },

  async xoaGiaSach(id) {
    await db.transaction("rw", [db.giaSach, db.mucGiaSach], async () => {
      await db.giaSach.delete(id);
      // Bỏ giá khỏi các cuốn đang nằm trong đó; cuốn sách vẫn ở lại giá sách.
      const lienQuan = await db.mucGiaSach.toArray();
      const canSua = lienQuan.filter((m) => m.giaIds.includes(id));
      await db.mucGiaSach.bulkPut(
        canSua.map((m) => ({ ...m, giaIds: m.giaIds.filter((g) => g !== id) })),
      );
    });
  },

  async layMucGiaSach() {
    return db.mucGiaSach.orderBy("capNhatLuc").reverse().toArray();
  },

  async layMotMucGiaSach(ref) {
    return db.mucGiaSach.get(ref);
  },

  async luuMucGiaSach(muc) {
    await db.mucGiaSach.put(muc);
  },

  async doiTrangThaiDoc(ref, trangThai) {
    const bayGio = Date.now();
    const cu = await db.mucGiaSach.get(ref);
    await db.mucGiaSach.put({
      id: ref,
      giaIds: cu?.giaIds ?? [],
      diem: cu?.diem,
      // Mốc bắt đầu ghi lần đầu chuyển sang "đang đọc" và giữ nguyên sau đó,
      // để đọc lại lần hai không xoá mất lịch sử lần đầu.
      batDauLuc:
        cu?.batDauLuc ?? (trangThai === "dang-doc" || trangThai === "da-doc" ? bayGio : undefined),
      ketThucLuc: trangThai === "da-doc" ? (cu?.ketThucLuc ?? bayGio) : undefined,
      trangThai,
      capNhatLuc: bayGio,
    });
  },

  async boKhoiGiaSach(ref) {
    await db.mucGiaSach.delete(ref);
  },

  async themGhiChep(gc) {
    await db.ghiChep.put(gc);
  },

  async suaGhiChep(id, thayDoi) {
    await db.ghiChep.update(id, thayDoi);
  },

  async xoaGhiChep(id) {
    await db.ghiChep.delete(id);
  },

  async layGhiChep(ref) {
    const ds = ref
      ? await db.ghiChep.where("sachRef").equals(ref).toArray()
      : await db.ghiChep.toArray();
    return ds.sort((a, b) => b.createdAt - a.createdAt);
  },

  async layNguoiDung(id) {
    return db.nguoiDung.get(id);
  },

  async layTatCaNguoiDung() {
    return db.nguoiDung.toArray();
  },

  async luuNguoiDung(nd) {
    await db.nguoiDung.put(nd);
  },

  async layDangTheoDoi(nguoiTheoDoi) {
    const ds = await db.theoDoi.where("nguoiTheoDoi").equals(nguoiTheoDoi).toArray();
    return ds.map((t) => t.nguoiDuocTheoDoi);
  },

  async layNguoiTheoDoi(nguoiDuocTheoDoi) {
    const ds = await db.theoDoi.where("nguoiDuocTheoDoi").equals(nguoiDuocTheoDoi).toArray();
    return ds.map((t) => t.nguoiTheoDoi);
  },

  async datTheoDoi(nguoiTheoDoi, nguoiDuocTheoDoi, theoDoi) {
    const id = `${nguoiTheoDoi}|${nguoiDuocTheoDoi}`;
    if (theoDoi) {
      await db.theoDoi.put({ id, nguoiTheoDoi, nguoiDuocTheoDoi, createdAt: Date.now() });
    } else {
      await db.theoDoi.delete(id);
    }
  },

  async layBaiDang(gioiHan) {
    const q = db.baiDang.orderBy("createdAt").reverse();
    return gioiHan ? q.limit(gioiHan).toArray() : q.toArray();
  },

  async layBaiDangCuaNguoi(tacGiaId) {
    const ds = await db.baiDang.where("tacGiaId").equals(tacGiaId).toArray();
    return ds.sort((a, b) => b.createdAt - a.createdAt);
  },

  async themBaiDang(bai) {
    await db.baiDang.put(bai);
  },

  async xoaBaiDang(id) {
    await db.baiDang.delete(id);
  },

  async doiThichBaiDang(id) {
    const bai = await db.baiDang.get(id);
    if (!bai) return;
    const daThich = !bai.daThich;
    await db.baiDang.update(id, {
      daThich,
      thich: Math.max(0, bai.thich + (daThich ? 1 : -1)),
    });
  },

  async themBinhLuan(baiId, bl) {
    const bai = await db.baiDang.get(baiId);
    if (!bai) return;
    await db.baiDang.update(baiId, { binhLuan: [...bai.binhLuan, bl] });
  },

  async layCauLacBo() {
    return db.cauLacBo.orderBy("createdAt").toArray();
  },

  async layMotCauLacBo(id) {
    return db.cauLacBo.get(id);
  },

  async datThamGiaCauLacBo(id, thamGia) {
    const clb = await db.cauLacBo.get(id);
    if (!clb) return;
    const thanhVienIds = thamGia
      ? Array.from(new Set([...clb.thanhVienIds, TOI]))
      : clb.thanhVienIds.filter((v) => v !== TOI);
    await db.cauLacBo.update(id, { daThamGia: thamGia, thanhVienIds });
  },

  async xoaDuLieuMau() {
    await db.transaction(
      "rw",
      [db.sachDanhMuc, db.nguoiDung, db.baiDang, db.theoDoi, db.cauLacBo],
      async () => {
        await Promise.all([
          db.sachDanhMuc.clear(),
          db.nguoiDung.clear(),
          db.baiDang.clear(),
          db.theoDoi.clear(),
          db.cauLacBo.clear(),
        ]);
      },
    );
  },
};
