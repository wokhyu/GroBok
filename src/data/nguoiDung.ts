/**
 * Người dùng mẫu cho phần cộng đồng.
 *
 * Đây là nhân vật hư cấu do dự án tự đặt, không phải người thật và không lấy
 * từ nền tảng nào khác. Giao diện phải nói rõ điều đó ở đầu bảng tin.
 *
 * `sachDeDoi` và `dangDoc` dùng id trong `SACH_MAU`; `lib/seed.ts` gắn tiền tố
 * `dm:` khi nạp vào Dexie.
 */

export interface NguoiDungMau {
  id: string;
  ten: string;
  gioiThieu: string;
  soThich: string[];
  /** Id sách trong `SACH_MAU`, chưa có tiền tố nguồn. */
  sachDeDoi: string[];
  /** Sách người này đang đọc, dùng để tính người cùng gu. */
  dangDoc: string[];
  daDoc: string[];
  /** Người dùng mẫu mà "tôi" đã theo dõi sẵn từ đầu. */
  toiTheoDoi?: boolean;
}

export const NGUOI_DUNG_MAU: NguoiDungMau[] = [
  {
    id: "mai-linh",
    ten: "Mai Linh",
    gioiThieu: "Đọc chậm, ghi nhiều. Thích văn học Việt và tản văn về Hà Nội.",
    soThich: ["van-hoc-viet", "tan-van"],
    sachDeDoi: ["truyen-kieu", "thuong-nho-muoi-hai"],
    dangDoc: ["canh-dong-bat-tan"],
    daDoc: ["chi-pheo", "so-do", "ha-noi-bam-sau", "mat-biec"],
    toiTheoDoi: true,
  },
  {
    id: "quang-huy",
    ten: "Quang Huy",
    gioiThieu: "Dân kỹ thuật, đọc khoa học và lịch sử cho đỡ chật đầu.",
    soThich: ["khoa-hoc", "lich-su"],
    sachDeDoi: ["sapiens", "gen-vi-ky"],
    dangDoc: ["sung-vi-trung-va-thep"],
    daDoc: ["homo-deus", "vu-tru-trong-vo-hat-de", "tu-duy-nhanh-va-cham"],
    toiTheoDoi: true,
  },
  {
    id: "thu-hien",
    ten: "Thu Hiền",
    gioiThieu: "Mỗi tối một chương trước khi ngủ. Sưu tầm trích đoạn.",
    soThich: ["van-hoc-nuoc-ngoai", "tam-ly"],
    sachDeDoi: ["hoang-tu-be", "di-tim-le-song"],
    dangDoc: ["rung-na-uy"],
    daDoc: ["tiem-tap-hoa-namiya", "neu-gap-nguoi-ay", "khi-hoi-tho-hoa-thinh-khong"],
    toiTheoDoi: true,
  },
  {
    id: "duc-anh",
    ten: "Đức Anh",
    gioiThieu: "Trinh thám và chỉ trinh thám. Ai spoil là nghỉ chơi.",
    soThich: ["trinh-tham"],
    sachDeDoi: ["phia-sau-nghi-can-x"],
    dangDoc: ["co-gai-tren-tau"],
    daDoc: ["tiem-tap-hoa-namiya", "1984"],
  },
  {
    id: "ngoc-tram",
    ten: "Ngọc Trâm",
    gioiThieu: "Giáo viên cấp hai. Đọc để có chuyện kể cho học trò.",
    soThich: ["thieu-nhi", "van-hoc-viet"],
    sachDeDoi: ["totto-chan", "de-men"],
    dangDoc: ["vua-nham-mat"],
    daDoc: ["dat-rung-phuong-nam", "nhung-tam-long-cao-ca", "hoa-vang-co-xanh"],
    toiTheoDoi: true,
  },
  {
    id: "hoang-nam",
    ten: "Hoàng Nam",
    gioiThieu: "Đang xây một sản phẩm nhỏ. Đọc kinh doanh nhưng cố không thành người máy.",
    soThich: ["kinh-doanh", "ky-nang"],
    sachDeDoi: ["thoi-quen-nguyen-tu"],
    dangDoc: ["nha-lanh-dao-khong-chuc-danh"],
    daDoc: ["tu-tot-den-vi-dai", "dac-nhan-tam", "dieu-y-nghia-nhat"],
  },
  {
    id: "phuong-vy",
    ten: "Phương Vy",
    gioiThieu: "Sinh viên năm ba. Mượn sách thư viện nhiều hơn mua.",
    soThich: ["van-hoc-nuoc-ngoai", "ky-nang"],
    sachDeDoi: ["nha-gia-kim"],
    dangDoc: ["bat-tre-dong-xanh"],
    daDoc: ["tuoi-tre-dang-gia", "hoang-tu-be"],
  },
  {
    id: "ba-tuan",
    ten: "Bá Tuấn",
    gioiThieu: "Đọc sách giấy, ghi chú bằng bút chì. Ghét gấp mép trang.",
    soThich: ["van-hoc-viet", "hoi-ky"],
    sachDeDoi: ["noi-buon-chien-tranh", "nhat-ky-dang-thuy-tram"],
    dangDoc: ["song-mon"],
    daDoc: ["tat-den", "nhung-ngay-tho-au", "vang-bong-mot-thoi"],
  },
  {
    id: "khanh-chi",
    ten: "Khánh Chi",
    gioiThieu: "Làm nghề tự do. Đọc nhiều nhất trong quán cà phê buổi sáng.",
    soThich: ["tan-van", "tam-ly"],
    sachDeDoi: ["khi-hoi-tho-hoa-thinh-khong"],
    dangDoc: ["mieng-ngon-ha-noi"],
    daDoc: ["thuong-nho-muoi-hai", "di-tim-le-song", "tu-duy-nhanh-va-cham"],
    toiTheoDoi: true,
  },
  {
    id: "minh-triet",
    ten: "Minh Triết",
    gioiThieu: "Thích sách đặt câu hỏi hơn sách trả lời.",
    soThich: ["triet-hoc", "khoa-hoc"],
    sachDeDoi: ["1984", "di-tim-le-song"],
    dangDoc: ["hanh-trinh-ve-phuong-dong"],
    daDoc: ["trai-suc-vat", "muon-kiep-nhan-sinh", "nha-gia-kim"],
  },
  {
    id: "lan-huong",
    ten: "Lan Hương",
    gioiThieu: "Mẹ hai bé. Đọc mười lăm phút mỗi ngày, không hơn được.",
    soThich: ["thieu-nhi", "ky-nang"],
    sachDeDoi: ["totto-chan"],
    dangDoc: ["thoi-quen-nguyen-tu"],
    daDoc: ["de-men", "cho-toi-xin-mot-ve"],
  },
  {
    id: "tuan-kiet",
    ten: "Tuấn Kiệt",
    gioiThieu: "Đọc Murakami hết một vòng rồi quay lại đọc từ đầu.",
    soThich: ["van-hoc-nuoc-ngoai"],
    sachDeDoi: ["kafka-ben-bo-bien", "rung-na-uy"],
    dangDoc: ["nguoi-dan-ong-ten-ove"],
    daDoc: ["giet-con-chim-nhai", "bat-tre-dong-xanh", "rung-na-uy"],
  },
];
