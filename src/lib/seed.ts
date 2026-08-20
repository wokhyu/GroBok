import {
  db,
  TOI,
  type BaiDang,
  type CauLacBo,
  type NguoiDung,
  type SachDanhMuc,
  type ThachThuc,
  type TheoDoi,
  type ThongBao,
  type TinNhanClb,
} from "@/lib/db";
import { chuanHoaTimKiem } from "@/lib/vietnamese";
import { refDanhMuc } from "@/lib/sachRef";
import { SACH_MAU } from "@/data/sach";
import { NGUOI_DUNG_MAU } from "@/data/nguoiDung";
import { BAI_DANG_MAU } from "@/data/baiDang";
import { CAU_LAC_BO_MAU } from "@/data/cauLacBo";
import { THACH_THUC_MAU } from "@/data/thachThuc";
import { THONG_BAO_MAU } from "@/data/thongBao";
import { congNgay, ngayDiaPhuong } from "@/lib/stats";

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
  if ((await db.sachDanhMuc.count()) > 0) {
    await vaCauLacBo();
    await vaThachThuc();
    await vaBaiDangMau();
    await vaThongBao();
    return;
  }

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

  const baiDang = dungBaiDang(bayGio);

  const cauLacBo: CauLacBo[] = CAU_LAC_BO_MAU.map((c) => ({
    id: c.id,
    ten: c.ten,
    moTa: c.moTa,
    sachRef: c.sachId ? refDanhMuc(c.sachId) : undefined,
    lich: c.lich,
    thanhVienIds: c.thanhVienIds,
    quanTriId: c.quanTriId,
    noiQuy: c.noiQuy,
    hashtag: c.hashtag,
    createdAt: bayGio,
  }));

  const chatClb: TinNhanClb[] = CAU_LAC_BO_MAU.flatMap((c) =>
    (c.chat ?? []).map((t, i) => ({
      id: `${c.id}-t${i}`,
      clbId: c.id,
      tacGiaId: t.tacGiaId,
      noiDung: t.noiDung,
      createdAt: bayGio - t.phutTruoc * 60_000,
    })),
  );

  const thachThuc: ThachThuc[] = dungThachThuc(bayGio);

  const theoDoi: TheoDoi[] = NGUOI_DUNG_MAU.filter((n) => n.toiTheoDoi).map((n) => ({
    id: `${TOI}|${n.id}`,
    nguoiTheoDoi: TOI,
    nguoiDuocTheoDoi: n.id,
    createdAt: bayGio,
  }));

  await db.transaction(
    "rw",
    [
      db.sachDanhMuc,
      db.nguoiDung,
      db.baiDang,
      db.cauLacBo,
      db.chatClb,
      db.thachThuc,
      db.theoDoi,
      db.thongBao,
    ],
    async () => {
      await Promise.all([
        db.sachDanhMuc.bulkPut(sach),
        db.nguoiDung.bulkPut(nguoiDung),
        db.baiDang.bulkPut(baiDang),
        db.cauLacBo.bulkPut(cauLacBo),
        db.chatClb.bulkPut(chatClb),
        db.thachThuc.bulkPut(thachThuc),
        db.theoDoi.bulkPut(theoDoi),
        db.thongBao.bulkPut(dungThongBao(bayGio)),
      ]);
    },
  );
}

/**
 * Bổ sung nội quy, hashtag, chủ nhóm và dòng chat cho máy đã nạp dữ liệu mẫu từ
 * bản cũ.
 *
 * Chỉ chạm đúng những trường mới nên lựa chọn của người dùng — đã vào nhóm nào,
 * đã nhắn gì — vẫn còn nguyên. Nạp lại toàn bộ dữ liệu mẫu sẽ xoá mất chỗ đó.
 */
async function vaCauLacBo(): Promise<void> {
  const cu = await db.cauLacBo.toArray();
  const thieu = cu.filter((c) => !c.quanTriId);
  if (thieu.length === 0) return;

  const bayGio = Date.now();
  const mau = new Map(CAU_LAC_BO_MAU.map((c) => [c.id, c]));

  const va: CauLacBo[] = [];
  for (const c of thieu) {
    const m = mau.get(c.id);
    // Nhóm nào không còn trong dữ liệu mẫu thì bỏ qua, không dựng nội quy giả.
    if (!m) continue;
    va.push({ ...c, quanTriId: m.quanTriId, noiQuy: m.noiQuy, hashtag: m.hashtag });
  }

  const chat: TinNhanClb[] = va.flatMap((c) =>
    (mau.get(c.id)?.chat ?? []).map((t, i) => ({
      id: `${c.id}-t${i}`,
      clbId: c.id,
      tacGiaId: t.tacGiaId,
      noiDung: t.noiDung,
      createdAt: bayGio - t.phutTruoc * 60_000,
    })),
  );

  await db.transaction("rw", [db.cauLacBo, db.chatClb], async () => {
    await db.cauLacBo.bulkPut(va);
    await db.chatClb.bulkPut(chat);
  });
}

function dungBaiDang(bayGio: number): BaiDang[] {
  return BAI_DANG_MAU.map((b) => ({
    id: b.id,
    tacGiaId: b.tacGiaId,
    sachRef: b.sachId ? refDanhMuc(b.sachId) : undefined,
    kieu: b.kieu,
    noiDung: b.noiDung,
    createdAt: bayGio - b.phutTruoc * 60_000,
    thich: b.thich,
    hashtag: b.hashtag,
    binhLuan: (b.binhLuan ?? []).map((c, i) => ({
      id: `${b.id}-c${i}`,
      tacGiaId: c.tacGiaId,
      noiDung: c.noiDung,
      createdAt: bayGio - c.phutTruoc * 60_000,
    })),
  }));
}

/**
 * Thêm những bài đăng mẫu mới có trong bản này mà máy cũ chưa từng nạp.
 *
 * Chỉ ghi bài chưa tồn tại, nên lượt thích và bình luận người dùng đã để lại
 * trên bài cũ không bị ghi đè.
 */
async function vaBaiDangMau(): Promise<void> {
  const co = new Set(await db.baiDang.toCollection().primaryKeys());
  const thieu = dungBaiDang(Date.now()).filter((b) => !co.has(b.id));
  if (thieu.length === 0) return;
  await db.baiDang.bulkPut(thieu);
}

/**
 * Đổi mốc lệch ngày trong dữ liệu mẫu thành ngày thật.
 *
 * Người dùng chưa tham gia thử thách nào: `thanhVienIds` giữ nguyên danh sách
 * nhân vật mẫu, bấm nút "Tham gia" mới thêm mình vào.
 */
function dungThachThuc(bayGio: number): ThachThuc[] {
  const homNay = ngayDiaPhuong(new Date(bayGio));
  return THACH_THUC_MAU.map((t) => ({
    id: t.id,
    ten: t.ten,
    moTa: t.moTa,
    loaiMucTieu: t.loaiMucTieu,
    mucTieu: t.mucTieu,
    batDau: congNgay(homNay, t.batDauSauNgay),
    ketThuc: congNgay(homNay, t.ketThucSauNgay),
    nguoiTaoId: t.nguoiTaoId,
    thanhVienIds: t.thanhVienIds,
    createdAt: bayGio,
  }));
}

/**
 * Nạp thử thách mẫu cho máy đã có dữ liệu từ bản cũ chưa có bảng này.
 *
 * Bảng rỗng mới nạp; người dùng tự xoá hết thử thách thì lần mở sau có lại,
 * đổi lại thử thách họ đã tạo và đã tham gia không bị đụng tới.
 */
async function vaThachThuc(): Promise<void> {
  if ((await db.thachThuc.count()) > 0) return;
  await db.thachThuc.bulkPut(dungThachThuc(Date.now()));
}

function dungThongBao(bayGio: number): ThongBao[] {
  return THONG_BAO_MAU.map((t) => ({
    id: t.id,
    kieu: t.kieu,
    tuNguoiId: t.tuNguoiId,
    href: t.href,
    noiDung: t.noiDung,
    daDoc: false,
    createdAt: bayGio - t.phutTruoc * 60_000,
  }));
}

/**
 * Nạp thông báo mẫu.
 *
 * Chỉ nạp khi bảng rỗng: người dùng đã đọc hết rồi thì không dựng lại chấm đỏ
 * ở mỗi lần mở app.
 */
async function vaThongBao(): Promise<void> {
  if ((await db.thongBao.count()) > 0) return;
  await db.thongBao.bulkPut(dungThongBao(Date.now()));
}

/** Cho phép nạp lại sau khi người dùng xoá sạch dữ liệu ở trang cài đặt. */
export function quenTrangThaiNap(): void {
  dangChay = null;
}
