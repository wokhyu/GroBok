import Dexie, { type EntityTable } from "dexie";

export type DinhDangSach = "epub" | "pdf";
export type Theme = "sang" | "toi" | "giay";
export type KieuChu = "sans" | "serif";

/**
 * Tham chiếu tới một cuốn sách, dùng chung cho cả hai nguồn: file người dùng tự
 * tải lên (`local:<id>`) và mục trong danh mục dựng sẵn (`dm:<id>`).
 *
 * Cố tình để dạng chuỗi thay vì object `{ nguon, id }` vì Dexie chỉ index được
 * giá trị nguyên thuỷ — có index thì mới lọc ghi chép và bài đăng theo sách được.
 */
export type SachRef = string;

export type TrangThaiDoc = "muon-doc" | "dang-doc" | "da-doc";
export type KieuGhiChep = "trich-doan" | "cam-nhan" | "mot-dong";

export interface Book {
  id: string;
  title: string;
  author: string;
  /** Tiêu đề đã bỏ dấu, phục vụ tìm kiếm không dấu. */
  titleNorm: string;
  authorNorm: string;
  format: DinhDangSach;
  /** File gốc người dùng upload. */
  file: Blob;
  cover?: Blob;
  addedAt: number;
  lastOpenedAt?: number;
  /** Người dùng đánh dấu file này để chia sẻ với nhóm nội bộ. */
  chiaSeNhom?: boolean;
  nguoiTaiLenId?: string;
  /** Khoá của file trong kho chung; chỉ có khi đã bật chia sẻ. */
  fileHash?: string;
}

export interface Progress {
  bookId: string;
  /** EPUB: chuỗi CFI. PDF: số trang dạng chuỗi. */
  locator: string;
  /** 0..1 */
  percent: number;
  updatedAt: number;
}

export interface ReadingSession {
  id?: number;
  bookId: string;
  /** 'YYYY-MM-DD' theo giờ địa phương của máy. */
  date: string;
  startedAt: number;
  /** Thời gian đọc thực tế, không tính lúc tab bị ẩn hoặc người dùng idle. */
  seconds: number;
}

export interface Bookmark {
  id?: number;
  bookId: string;
  locator: string;
  excerpt: string;
  note?: string;
  createdAt: number;
}

/** Một cuốn trong danh mục dựng sẵn. Không có file, chỉ có thông tin để ghi chép. */
export interface SachDanhMuc {
  id: string;
  title: string;
  author: string;
  titleNorm: string;
  authorNorm: string;
  moTa: string;
  theLoai: string[];
  /** Nhãn tâm trạng phục vụ gợi ý: "buon", "can-dong-luc"… */
  tamTrang: string[];
  nam?: number;
  nxb?: string;
  soTrang?: number;
  /** Điểm trung bình dựng sẵn, 0..5. */
  diemTb?: number;
  luotDanhGia?: number;
}

/** Giá sách người dùng tự tạo, ngoài ba trạng thái đọc mặc định. */
export interface GiaSach {
  id: string;
  ten: string;
  bieuTuong: string;
  createdAt: number;
}

/**
 * Một cuốn đã được đưa vào giá sách của người dùng.
 * `id` chính là `sachRef` — mỗi cuốn chỉ có một mục, nên `put` là đủ để cập nhật.
 */
export interface MucGiaSach {
  id: SachRef;
  trangThai: TrangThaiDoc;
  giaIds: string[];
  /** Người dùng tự chấm, 1..5. */
  diem?: number;
  batDauLuc?: number;
  ketThucLuc?: number;
  capNhatLuc: number;
}

export interface GhiChep {
  id: string;
  sachRef: SachRef;
  kieu: KieuGhiChep;
  noiDung: string;
  trang?: number;
  riengTu: boolean;
  createdAt: number;
  thich: number;
  /** Có khi ghi chép này được đăng kèm thành `BaiDang`; giữ để bảng tin khỏi
   * hiện trùng và để xoá một lượt cả hai sau này. */
  daDangId?: string;
}

export interface NguoiDung {
  id: string;
  ten: string;
  tenNorm: string;
  gioiThieu: string;
  soThich: string[];
  sachDeDoi: SachRef[];
  /** Sách người này đang đọc và đã đọc. Dùng để tìm người cùng gu và người
   * đang đọc chung một cuốn; người dùng thật thì lấy từ bảng `mucGiaSach`. */
  dangDoc?: SachRef[];
  daDoc?: SachRef[];
  /** Đúng với đúng một bản ghi: chính người đang dùng máy. */
  laToi?: boolean;
}

export interface BinhLuan {
  id: string;
  tacGiaId: string;
  noiDung: string;
  createdAt: number;
}

export interface BaiDang {
  id: string;
  tacGiaId: string;
  sachRef?: SachRef;
  kieu: KieuGhiChep | "chia-se" | "hoi-sach";
  noiDung: string;
  createdAt: number;
  thich: number;
  daThich?: boolean;
  binhLuan: BinhLuan[];
  /** Id trong bảng `anh`. Bài đăng cũ không có trường này nên để tuỳ chọn. */
  anhIds?: string[];
  /** Chấm sao kèm bài, 1..5. */
  diem?: number;
  /** Có thì bài chỉ hiện trong câu lạc bộ đó, không ra bảng tin chung. */
  clbId?: string;
  /** Thẻ `#tu-khoa` tách ra từ nội dung, đã bỏ dấu thăng. */
  hashtag?: string[];
}

/** `id` là `${nguoiTheoDoi}|${nguoiDuocTheoDoi}` để khỏi cần khoá phức hợp. */
export interface TheoDoi {
  id: string;
  nguoiTheoDoi: string;
  nguoiDuocTheoDoi: string;
  createdAt: number;
}

export interface CauLacBo {
  id: string;
  ten: string;
  moTa: string;
  sachRef?: SachRef;
  /** Lịch sinh hoạt dạng chữ, ví dụ "Tối thứ Năm hằng tuần". */
  lich: string;
  thanhVienIds: string[];
  daThamGia?: boolean;
  createdAt: number;
  /** Nội quy nhóm, giữ nguyên xuống dòng khi hiển thị. */
  noiQuy?: string;
  hashtag?: string[];
  anhBiaId?: string;
  /** Người lập nhóm; hiện chưa dùng để phân quyền, chỉ để hiển thị. */
  quanTriId?: string;
}

/**
 * Ảnh người dùng đính vào bài đăng.
 *
 * Lưu Blob đã nén sẵn ở tầng giao diện (WebP, cạnh dài ≤ 1600px) chứ không lưu
 * file gốc: ảnh chụp từ điện thoại tầm 4–8MB, vài chục ảnh là đầy hạn mức
 * IndexedDB của trình duyệt.
 */
export interface Anh {
  id: string;
  blob: Blob;
  rong: number;
  cao: number;
  taoLuc: number;
}

export type LoaiMucTieu = "so-cuon" | "so-phut";

export interface ThachThuc {
  id: string;
  ten: string;
  moTa: string;
  anhBiaId?: string;
  loaiMucTieu: LoaiMucTieu;
  mucTieu: number;
  /** 'YYYY-MM-DD' cho khớp `ReadingSession.date`, tính cả hai đầu. */
  batDau: string;
  ketThuc: string;
  nguoiTaoId: string;
  thanhVienIds: string[];
  createdAt: number;
}

export interface TinNhanClb {
  id: string;
  clbId: string;
  tacGiaId: string;
  noiDung: string;
  createdAt: number;
}

export type KieuThongBao =
  | "thich"
  | "binh-luan"
  | "theo-doi"
  | "chat-clb"
  | "thach-thuc";

/**
 * Một dòng trong màn hình thông báo.
 *
 * `href` lưu sẵn nơi cần mở khi bấm vào, thay vì dựng lại đường dẫn từ `kieu` —
 * mỗi loại trỏ tới một trang khác nhau và danh sách loại sẽ còn dài thêm.
 */
export interface ThongBao {
  id: string;
  kieu: KieuThongBao;
  /** Người gây ra thông báo; bỏ trống khi là thông báo của hệ thống. */
  tuNguoiId?: string;
  href: string;
  /** Một dòng mô tả, ví dụ tên bài đăng hoặc câu nhắn. */
  noiDung?: string;
  daDoc: boolean;
  createdAt: number;
}

/**
 * Một file trong kho chung, đánh khoá bằng chuỗi băm nội dung.
 *
 * Trùng nội dung là trùng khoá nên cả nhóm cùng đọc một cuốn chỉ tốn một bản.
 * Khi kho chuyển lên máy chủ, bảng này tụt xuống làm bộ đệm ngoại tuyến và
 * `dungLuc` quyết định bản nào bị dọn trước.
 */
export interface FileKho {
  hash: string;
  /**
   * Nội dung. Bỏ trống khi kho thật nằm trên mạng và bản trong máy đã bị dọn:
   * lúc đó dòng này chỉ còn là metadata, đọc lại thì tải về rồi điền vào.
   */
  blob?: Blob;
  soByte: number;
  dinhDang: DinhDangSach;
  taoLuc: number;
  /** Lần cuối đọc tới. */
  dungLuc: number;
  /** Bản gốc của máy này chứ không phải bản tải về; không được dọn. */
  goc?: boolean;
}

/**
 * Ai đưa file nào lên. Tách khỏi `FileKho` vì nhiều người có thể cùng sở hữu
 * một nội dung: hạn mức tính theo bảng này, còn nội dung chỉ xoá khi không
 * còn ai giữ.
 */
export interface FileSoHuu {
  /** `${hash}|${nguoiId}` để khỏi cần khoá phức hợp. */
  id: string;
  hash: string;
  nguoiId: string;
  /** Tên sách lúc chia sẻ, giữ lại để liệt kê mà không phải tra bảng `books`. */
  ten: string;
  soByte: number;
  taoLuc: number;
}

export interface Settings {
  id: "singleton";
  fontFamily: KieuChu;
  fontSize: number;
  lineHeight: number;
  theme: Theme;
  ttsVoiceUri?: string;
  ttsRate: number;
  dailyGoalMinutes: number;
  /** Thể loại người dùng quan tâm, chọn ở màn hình chào lần đầu. */
  interests: string[];
  daOnboard: boolean;
  /** Số cuốn muốn đọc xong trong năm. */
  mucTieuNam: number;
}

export const CAI_DAT_MAC_DINH: Settings = {
  id: "singleton",
  fontFamily: "serif",
  fontSize: 18,
  // 1.8 chứ không phải 1.5: chữ Việt có dấu thanh chồng lên dấu mũ (ế, ộ, ữ),
  // giãn dòng mặc định của web làm hàng trên hàng dưới dính vào nhau.
  lineHeight: 1.8,
  theme: "sang",
  ttsRate: 1,
  dailyGoalMinutes: 20,
  interests: [],
  daOnboard: false,
  mucTieuNam: 12,
};

/** Id của chính người dùng trong bảng `nguoiDung`. */
export const TOI = "toi";

const db = new Dexie("grobok") as Dexie & {
  books: EntityTable<Book, "id">;
  progress: EntityTable<Progress, "bookId">;
  sessions: EntityTable<ReadingSession, "id">;
  bookmarks: EntityTable<Bookmark, "id">;
  settings: EntityTable<Settings, "id">;
  sachDanhMuc: EntityTable<SachDanhMuc, "id">;
  giaSach: EntityTable<GiaSach, "id">;
  mucGiaSach: EntityTable<MucGiaSach, "id">;
  ghiChep: EntityTable<GhiChep, "id">;
  nguoiDung: EntityTable<NguoiDung, "id">;
  baiDang: EntityTable<BaiDang, "id">;
  theoDoi: EntityTable<TheoDoi, "id">;
  cauLacBo: EntityTable<CauLacBo, "id">;
  anh: EntityTable<Anh, "id">;
  thachThuc: EntityTable<ThachThuc, "id">;
  chatClb: EntityTable<TinNhanClb, "id">;
  thongBao: EntityTable<ThongBao, "id">;
  fileKho: EntityTable<FileKho, "hash">;
  fileSoHuu: EntityTable<FileSoHuu, "id">;
};

db.version(1).stores({
  books: "id, addedAt, lastOpenedAt, titleNorm",
  progress: "bookId, updatedAt",
  sessions: "++id, bookId, date",
  bookmarks: "++id, bookId, createdAt",
  settings: "id",
});

// Version 2 chỉ khai báo phần thêm mới; Dexie giữ nguyên các bảng của version 1.
// Dấu * là index đa trị, cho phép lọc theo một phần tử trong mảng.
db.version(2).stores({
  sachDanhMuc: "id, titleNorm, authorNorm, *theLoai, *tamTrang",
  giaSach: "id, createdAt",
  mucGiaSach: "id, trangThai, capNhatLuc",
  ghiChep: "id, sachRef, kieu, createdAt",
  nguoiDung: "id, tenNorm",
  baiDang: "id, tacGiaId, sachRef, createdAt",
  theoDoi: "id, nguoiTheoDoi, nguoiDuocTheoDoi",
  cauLacBo: "id, createdAt",
});

// Các trường thêm vào BaiDang, CauLacBo, Book và Settings ở version 3 đều tuỳ
// chọn nên không cần hàm upgrade: bản ghi cũ đọc ra vẫn hợp lệ.
db.version(3).stores({
  anh: "id, taoLuc",
  thachThuc: "id, batDau, ketThuc, createdAt",
  chatClb: "id, clbId, createdAt",
});

// Bảng thông báo thêm ở version 4; các bảng cũ giữ nguyên nên không cần upgrade.
db.version(4).stores({
  thongBao: "id, createdAt, daDoc",
});

// Kho file dùng chung thêm ở version 5. `Book.fileHash` là trường tuỳ chọn nên
// sách cũ đọc ra vẫn hợp lệ, không cần hàm upgrade.
db.version(5).stores({
  fileKho: "hash, dungLuc, taoLuc",
  fileSoHuu: "id, hash, nguoiId, taoLuc",
});

export { db };
