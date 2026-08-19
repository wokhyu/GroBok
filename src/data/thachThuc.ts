/**
 * Thử thách đọc mẫu. Người tạo và người tham gia đều là nhân vật hư cấu.
 *
 * Mốc thời gian ghi bằng số ngày lệch so với hôm nay; `lib/seed.ts` đổi thành
 * ngày thật lúc nạp, để dữ liệu mẫu không bị cũ đi theo thời gian.
 */
import type { LoaiMucTieu } from "@/lib/db";

export interface ThachThucMau {
  id: string;
  ten: string;
  moTa: string;
  loaiMucTieu: LoaiMucTieu;
  mucTieu: number;
  /** Âm là đã bắt đầu từ trước, dương là còn chờ tới ngày. */
  batDauSauNgay: number;
  ketThucSauNgay: number;
  nguoiTaoId: string;
  thanhVienIds: string[];
}

export const THACH_THUC_MAU: ThachThucMau[] = [
  {
    id: "tt-thang-nay-ba-cuon",
    ten: "Tháng này ba cuốn",
    moTa:
      "Đọc xong ba cuốn trong tháng, dày mỏng không quan trọng. Đánh dấu đã đọc trên giá sách là được tính.",
    loaiMucTieu: "so-cuon",
    mucTieu: 3,
    batDauSauNgay: -18,
    ketThucSauNgay: 12,
    nguoiTaoId: "hoang-nam",
    thanhVienIds: ["hoang-nam", "phuong-vy", "tuan-kiet", "khanh-chi", "duc-anh"],
  },
  {
    id: "tt-hai-muoi-phut-moi-toi",
    ten: "Hai mươi phút mỗi tối",
    moTa:
      "Cộng dồn 600 phút trong 30 ngày, tức trung bình hai mươi phút một tối. Bỏ một tối thì tối sau bù, không ai trừ điểm.",
    loaiMucTieu: "so-phut",
    mucTieu: 600,
    batDauSauNgay: -6,
    ketThucSauNgay: 24,
    nguoiTaoId: "lan-huong",
    thanhVienIds: ["lan-huong", "thu-hien", "ngoc-tram", "mai-linh"],
  },
  {
    id: "tt-tuan-le-doc-cham",
    ten: "Tuần lễ đọc chậm",
    moTa:
      "Bảy ngày, mỗi ngày ít nhất bốn mươi phút, đọc một cuốn duy nhất và không đọc lướt. Ai muốn thử thì ghi tên trước.",
    loaiMucTieu: "so-phut",
    mucTieu: 280,
    batDauSauNgay: 7,
    ketThucSauNgay: 13,
    nguoiTaoId: "ba-tuan",
    thanhVienIds: ["ba-tuan", "minh-triet"],
  },
  {
    id: "tt-mua-he-sach-cu",
    ten: "Mùa hè đọc lại sách cũ",
    moTa:
      "Đợt đã kết thúc: năm cuốn từng đọc thời đi học, đọc lại xem mình còn nghĩ giống hồi đó không.",
    loaiMucTieu: "so-cuon",
    mucTieu: 5,
    batDauSauNgay: -70,
    ketThucSauNgay: -12,
    nguoiTaoId: "ngoc-tram",
    thanhVienIds: ["ngoc-tram", "quang-huy", "mai-linh", "thu-hien"],
  },
];
