/**
 * Câu lạc bộ đọc sách mẫu. Nhân vật và lịch sinh hoạt đều là hư cấu.
 *
 * `sachId` là cuốn câu lạc bộ đang đọc chung trong kỳ này; `lib/seed.ts` gắn
 * tiền tố `dm:` khi nạp.
 */

export interface CauLacBoMau {
  id: string;
  ten: string;
  moTa: string;
  lich: string;
  sachId?: string;
  thanhVienIds: string[];
}

export const CAU_LAC_BO_MAU: CauLacBoMau[] = [
  {
    id: "clb-van-hoc-viet",
    ten: "Đọc lại văn học Việt",
    moTa:
      "Mỗi tháng một tác phẩm trong nước, ưu tiên những cuốn hồi phổ thông ai cũng học nhưng chưa ai đọc hết. Buổi sinh hoạt chỉ bàn về văn bản, không bàn về đề thi.",
    lich: "Tối thứ Năm cuối tháng",
    sachId: "song-mon",
    thanhVienIds: ["mai-linh", "ba-tuan", "ngoc-tram", "khanh-chi"],
  },
  {
    id: "clb-truoc-khi-ngu",
    ten: "Ba mươi phút trước khi ngủ",
    moTa:
      "Không có sách bắt buộc. Mỗi tối vào báo mình đọc được bao nhiêu phút, ai đứt chuỗi thì kể lý do cho vui. Hợp với người bận và hay bỏ dở.",
    lich: "Hằng ngày, báo trước 23 giờ",
    thanhVienIds: ["lan-huong", "thu-hien", "phuong-vy", "khanh-chi", "ngoc-tram"],
  },
  {
    id: "clb-trinh-tham",
    ten: "Hội không spoil",
    moTa:
      "Trinh thám và kinh dị. Luật duy nhất: mọi bình luận về nửa sau cuốn sách phải để trong phần ẩn. Vi phạm hai lần thì mời ra.",
    lich: "Tối thứ Bảy hai tuần một lần",
    sachId: "phia-sau-nghi-can-x",
    thanhVienIds: ["duc-anh", "tuan-kiet", "quang-huy"],
  },
  {
    id: "clb-khoa-hoc",
    ten: "Sách khoa học cho người ngoài ngành",
    moTa:
      "Đọc sách phổ biến khoa học và cùng nhau tra lại những chỗ nghi ngờ. Ai học đúng ngành thì làm người giải thích chứ không làm người chấm điểm.",
    lich: "Sáng Chủ nhật đầu tháng",
    sachId: "sung-vi-trung-va-thep",
    thanhVienIds: ["quang-huy", "minh-triet", "hoang-nam"],
  },
  {
    id: "clb-doc-cung-con",
    ten: "Đọc cùng con",
    moTa:
      "Dành cho phụ huynh và giáo viên: chọn sách thiếu nhi, thử đọc to, rồi kể lại xem bọn trẻ phản ứng thế nào. Phần hay nhất luôn là phần kể lại.",
    lich: "Chiều thứ Bảy hằng tuần",
    sachId: "totto-chan",
    thanhVienIds: ["ngoc-tram", "lan-huong", "mai-linh"],
  },
  {
    id: "clb-mot-cuon-mot-tuan",
    ten: "Một tuần một cuốn",
    moTa:
      "Câu lạc bộ cho người đọc nhanh: mỗi tuần chốt một cuốn dưới ba trăm trang, tối Chủ nhật mỗi người nói đúng ba phút. Ai không đọc kịp vẫn được vào nghe.",
    lich: "Tối Chủ nhật hằng tuần",
    sachId: "nha-gia-kim",
    thanhVienIds: ["phuong-vy", "hoang-nam", "tuan-kiet", "duc-anh", "minh-triet"],
  },
];
