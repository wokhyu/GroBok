import type {
  Anh,
  BaiDang,
  BinhLuan,
  Book,
  Bookmark,
  CauLacBo,
  DinhDangSach,
  GhiChep,
  GiaSach,
  MucGiaSach,
  NguoiDung,
  Progress,
  ReadingSession,
  SachDanhMuc,
  SachRef,
  Settings,
  ThachThuc,
  ThongBao,
  TinNhanClb,
  TrangThaiDoc,
} from "@/lib/db";

/**
 * Toàn bộ truy cập dữ liệu của app đi qua interface này.
 *
 * Giai đoạn MVP chỉ có bản cài đặt local (Dexie/IndexedDB). Khi thêm backend
 * chỉ cần viết thêm một bản cài đặt khác cho cùng interface rồi đổi export
 * trong `repo/index.ts` — tầng UI không phải sửa gì.
 */
export interface KhoDuLieu {
  /** Thêm sách mới; trả về id vừa tạo. */
  themSach(sach: Book): Promise<string>;
  layDanhSachSach(): Promise<Book[]>;
  laySach(id: string): Promise<Book | undefined>;
  xoaSach(id: string): Promise<void>;
  danhDauVuaMo(id: string): Promise<void>;
  /**
   * Bật/tắt cờ chia sẻ file trong nhóm. Đợt này chỉ ghi trong máy: chưa có
   * đường truyền thật, file vẫn nằm nguyên trong IndexedDB của người dùng.
   */
  datChiaSeSach(id: string, chiaSe: boolean): Promise<void>;

  luuTienDo(tienDo: Progress): Promise<void>;
  layTienDo(bookId: string): Promise<Progress | undefined>;
  layTatCaTienDo(): Promise<Progress[]>;

  ghiPhienDoc(phien: ReadingSession): Promise<void>;
  layPhienDoc(tuNgay?: string): Promise<ReadingSession[]>;

  themBookmark(bm: Bookmark): Promise<void>;
  layBookmark(bookId: string): Promise<Bookmark[]>;
  xoaBookmark(id: number): Promise<void>;

  layCaiDat(): Promise<Settings>;
  luuCaiDat(caiDat: Settings): Promise<void>;

  // --- Danh mục sách dựng sẵn ---

  layDanhMuc(): Promise<SachDanhMuc[]>;
  laySachDanhMuc(id: string): Promise<SachDanhMuc | undefined>;
  /** Lọc theo thể loại; bỏ trống thì lấy tất cả. Kết quả đã sắp theo lượt đánh giá. */
  timSachDanhMuc(tuKhoa: string, theLoai?: string): Promise<SachDanhMuc[]>;

  // --- Giá sách ---

  layGiaSach(): Promise<GiaSach[]>;
  themGiaSach(gia: GiaSach): Promise<void>;
  xoaGiaSach(id: string): Promise<void>;

  layMucGiaSach(): Promise<MucGiaSach[]>;
  layMotMucGiaSach(ref: SachRef): Promise<MucGiaSach | undefined>;
  /** Thêm mới hoặc cập nhật; `id` của mục chính là `SachRef` nên không bao giờ trùng. */
  luuMucGiaSach(muc: MucGiaSach): Promise<void>;
  doiTrangThaiDoc(ref: SachRef, trangThai: TrangThaiDoc): Promise<void>;
  boKhoiGiaSach(ref: SachRef): Promise<void>;

  // --- Ghi chép ---

  themGhiChep(gc: GhiChep): Promise<void>;
  suaGhiChep(id: string, thayDoi: Partial<GhiChep>): Promise<void>;
  xoaGhiChep(id: string): Promise<void>;
  /** Bỏ trống `ref` để lấy toàn bộ ghi chép, mới nhất trước. */
  layGhiChep(ref?: SachRef): Promise<GhiChep[]>;

  // --- Người dùng và theo dõi ---

  layNguoiDung(id: string): Promise<NguoiDung | undefined>;
  layTatCaNguoiDung(): Promise<NguoiDung[]>;
  luuNguoiDung(nd: NguoiDung): Promise<void>;
  layDangTheoDoi(nguoiTheoDoi: string): Promise<string[]>;
  layNguoiTheoDoi(nguoiDuocTheoDoi: string): Promise<string[]>;
  datTheoDoi(nguoiTheoDoi: string, nguoiDuocTheoDoi: string, theoDoi: boolean): Promise<void>;

  // --- Bảng tin ---

  layBaiDang(gioiHan?: number): Promise<BaiDang[]>;
  layBaiDangCuaNguoi(tacGiaId: string): Promise<BaiDang[]>;
  themBaiDang(bai: BaiDang): Promise<void>;
  xoaBaiDang(id: string): Promise<void>;
  /** Bật/tắt lượt thích của chính người dùng, đồng thời chỉnh số đếm hiển thị. */
  doiThichBaiDang(id: string): Promise<void>;
  themBinhLuan(baiId: string, bl: BinhLuan): Promise<void>;

  // --- Câu lạc bộ ---

  layCauLacBo(): Promise<CauLacBo[]>;
  layMotCauLacBo(id: string): Promise<CauLacBo | undefined>;
  datThamGiaCauLacBo(id: string, thamGia: boolean): Promise<void>;
  /** Bài đăng riêng của một câu lạc bộ, mới nhất trước. */
  layBaiDangCuaClb(clbId: string): Promise<BaiDang[]>;

  // --- Ảnh đính kèm bài đăng ---

  themAnh(anh: Anh): Promise<void>;
  layAnh(id: string): Promise<Anh | undefined>;
  layNhieuAnh(ids: string[]): Promise<Map<string, Anh>>;
  xoaAnh(id: string): Promise<void>;

  // --- Thử thách đọc ---

  layThachThuc(): Promise<ThachThuc[]>;
  layMotThachThuc(id: string): Promise<ThachThuc | undefined>;
  themThachThuc(tt: ThachThuc): Promise<void>;
  datThamGiaThachThuc(id: string, thamGia: boolean): Promise<void>;

  // --- Chat câu lạc bộ ---

  layChatClb(clbId: string): Promise<TinNhanClb[]>;
  guiChatClb(tn: TinNhanClb): Promise<void>;

  // --- Thông báo ---

  /** Mới nhất trước. */
  layThongBao(): Promise<ThongBao[]>;
  themThongBao(tb: ThongBao): Promise<void>;
  /** Bỏ trống `id` để đánh dấu đã đọc toàn bộ. */
  danhDauDaDoc(id?: string): Promise<void>;
  demThongBaoChuaDoc(): Promise<number>;

  /** Xoá sạch dữ liệu mẫu để nạp lại từ đầu. Không đụng tới sách người dùng tải lên. */
  xoaDuLieuMau(): Promise<void>;
}

/** Một file người dùng đang giữ trong kho chung. */
export interface FileTrongKho {
  hash: string;
  ten: string;
  soByte: number;
  taoLuc: number;
}

export interface ThongTinDay {
  nguoiId: string;
  ten: string;
  dinhDang: DinhDangSach;
}

/**
 * Kho file nhị phân, tách hẳn khỏi `KhoDuLieu`.
 *
 * Hai thứ này sẽ nằm ở hai nơi khác nhau khi lên mạng: metadata ở Postgres,
 * còn file ở kho đối tượng (Cloudflare R2). Giữ hai interface riêng để đổi
 * từng bên một mà bên kia không phải sửa theo.
 */
export interface KhoFile {
  /**
   * Đẩy file lên kho rồi ghi nhận người sở hữu; trả về chuỗi băm làm khoá.
   * Ném `LoiKhoFile` khi file quá cỡ hoặc người dùng hết hạn mức.
   */
  day(file: Blob, tt: ThongTinDay): Promise<string>;
  /** Lấy nội dung ra; bản cài đặt qua mạng phải đọc bộ đệm trước khi tải về. */
  tai(hash: string): Promise<Blob | undefined>;
  /** Có sẵn trong máy không, để biết cuốn nào đọc được lúc mất mạng. */
  coSan(hash: string): Promise<boolean>;
  /** Bỏ sở hữu. Nội dung chỉ mất khi không còn ai giữ. */
  boSoHuu(hash: string, nguoiId: string): Promise<void>;
  /** Mới chia sẻ trước. */
  layCuaNguoi(nguoiId: string): Promise<FileTrongKho[]>;
  /** Tổng số byte một người đang chiếm. */
  daDung(nguoiId: string): Promise<number>;
  /** Dọn bộ đệm về dưới hạn mức; trả về số byte đã giải phóng. */
  donDem(hanMuc?: number): Promise<number>;
}
