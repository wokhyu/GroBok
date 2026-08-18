import { db, TOI, type BaiDang, type CauLacBo, type NguoiDung, type SachDanhMuc, type TheoDoi } from "@/lib/db";
import { chuanHoaTimKiem } from "@/lib/vietnamese";
import { refDanhMuc } from "@/lib/sachRef";
import { SACH_MAU } from "@/data/sach";
import { NGUOI_DUNG_MAU } from "@/data/nguoiDung";
import { BAI_DANG_MAU } from "@/data/baiDang";
import { CAU_LAC_BO_MAU } from "@/data/cauLacBo";

/**
 * Nạp dữ liệu mẫu vào IndexedDB lần đầu người dùng mở ứng dụng.
 *
 * Điều kiện dừng là bảng `sachDanhMuc` đã có dữ liệu — chỉ cần một cờ duy nhất
 * vì bốn bảng luôn được nạp cùng nhau trong một transaction. Người dùng xoá dữ
 * liệu ở `/cai-dat` thì lần mở sau sẽ nạp lại.
 */

/** Chạy đúng một lần rồi thôi, kể cả khi nhiều component cùng gọi lúc khởi động. */
let dangChay: Promise<void> | null = null;

export function napDuLieuMau(): Promise<void> {
  dangChay ??= chay();
  return dangChay;
}

async function chay(): Promise<void> {
  if ((await db.sachDanhMuc.count()) > 0) return;

  const bayGio = Date.now();

  const sach: SachDanhMuc[] = SACH_MAU.map((s) => ({
    id: s.id,
    title: s.title,
    author: s.author,
    titleNorm: chuanHoaTimKiem(s.title),
    authorNorm: chuanHoaTimKiem(s.author),
    moTa: s.moTa,
    theLoai: s.theLoai,
    tamTrang: s.tamTrang,
    nam: s.nam,
    nxb: s.nxb,
    soTrang: s.soTrang,
    diemTb: s.diemTb,
    luotDanhGia: s.luotDanhGia,
  }));

  const nguoiDung: NguoiDung[] = NGUOI_DUNG_MAU.map((n) => ({
    id: n.id,
    ten: n.ten,
    tenNorm: chuanHoaTimKiem(n.ten),
    gioiThieu: n.gioiThieu,
    soThich: n.soThich,
    sachDeDoi: n.sachDeDoi.map(refDanhMuc),
    dangDoc: n.dangDoc.map(refDanhMuc),
    daDoc: n.daDoc.map(refDanhMuc),
  }));

  // Bản ghi của chính người dùng. Tên và giới thiệu sửa được ở trang hồ sơ.
  nguoiDung.push({
    id: TOI,
    ten: "Bạn",
    tenNorm: "ban",
    gioiThieu: "",
    soThich: [],
    sachDeDoi: [],
    dangDoc: [],
    daDoc: [],
    laToi: true,
  });

  const baiDang: BaiDang[] = BAI_DANG_MAU.map((b) => ({
    id: b.id,
    tacGiaId: b.tacGiaId,
    sachRef: b.sachId ? refDanhMuc(b.sachId) : undefined,
    kieu: b.kieu,
    noiDung: b.noiDung,
    createdAt: bayGio - b.phutTruoc * 60_000,
    thich: b.thich,
    binhLuan: (b.binhLuan ?? []).map((c, i) => ({
      id: `${b.id}-c${i}`,
      tacGiaId: c.tacGiaId,
      noiDung: c.noiDung,
      createdAt: bayGio - c.phutTruoc * 60_000,
    })),
  }));

  const cauLacBo: CauLacBo[] = CAU_LAC_BO_MAU.map((c) => ({
    id: c.id,
    ten: c.ten,
    moTa: c.moTa,
    sachRef: c.sachId ? refDanhMuc(c.sachId) : undefined,
    lich: c.lich,
    thanhVienIds: c.thanhVienIds,
    thaoLuan: (c.thaoLuan ?? []).map((t, i) => ({
      id: `${c.id}-t${i}`,
      tacGiaId: t.tacGiaId,
      noiDung: t.noiDung,
      createdAt: bayGio - t.phutTruoc * 60_000,
    })),
    createdAt: bayGio,
  }));

  const theoDoi: TheoDoi[] = NGUOI_DUNG_MAU.filter((n) => n.toiTheoDoi).map((n) => ({
    id: `${TOI}|${n.id}`,
    nguoiTheoDoi: TOI,
    nguoiDuocTheoDoi: n.id,
    createdAt: bayGio,
  }));

  await db.transaction(
    "rw",
    [db.sachDanhMuc, db.nguoiDung, db.baiDang, db.cauLacBo, db.theoDoi],
    async () => {
      await Promise.all([
        db.sachDanhMuc.bulkPut(sach),
        db.nguoiDung.bulkPut(nguoiDung),
        db.baiDang.bulkPut(baiDang),
        db.cauLacBo.bulkPut(cauLacBo),
        db.theoDoi.bulkPut(theoDoi),
      ]);
    },
  );
}

/** Cho phép nạp lại sau khi người dùng xoá sạch dữ liệu ở trang cài đặt. */
export function quenTrangThaiNap(): void {
  dangChay = null;
}
