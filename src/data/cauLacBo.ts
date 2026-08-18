/**
 * Câu lạc bộ đọc sách mẫu. Nhân vật và lịch sinh hoạt đều là hư cấu.
 *
 * `sachId` là cuốn câu lạc bộ đang đọc chung trong kỳ này; `lib/seed.ts` gắn
 * tiền tố `dm:` khi nạp.
 */

export interface ThaoLuanMau {
  tacGiaId: string;
  noiDung: string;
  /** Bao nhiêu phút trước lúc nạp dữ liệu; `lib/seed.ts` đổi thành mốc thật. */
  phutTruoc: number;
}

export interface CauLacBoMau {
  id: string;
  ten: string;
  moTa: string;
  lich: string;
  sachId?: string;
  thanhVienIds: string[];
  thaoLuan?: ThaoLuanMau[];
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
    thaoLuan: [
      {
        tacGiaId: "ba-tuan",
        noiDung:
          "Kỳ này đọc Sống mòn. Nhắc trước: nửa đầu chậm thật, nhưng đừng bỏ ở chương ba.",
        phutTruoc: 2880,
      },
      {
        tacGiaId: "khanh-chi",
        noiDung:
          "Em đọc tới đoạn Thứ tính tiền chợ mà thấy ngộp. Hoá ra sách viết năm bốn mươi mấy vẫn đúng y bây giờ.",
        phutTruoc: 1500,
      },
      {
        tacGiaId: "mai-linh",
        noiDung: "Buổi tới em xin nói về nhân vật Oanh, ba phút thôi ạ.",
        phutTruoc: 240,
      },
    ],
  },
  {
    id: "clb-truoc-khi-ngu",
    ten: "Ba mươi phút trước khi ngủ",
    moTa:
      "Không có sách bắt buộc. Mỗi tối vào báo mình đọc được bao nhiêu phút, ai đứt chuỗi thì kể lý do cho vui. Hợp với người bận và hay bỏ dở.",
    lich: "Hằng ngày, báo trước 23 giờ",
    thanhVienIds: ["lan-huong", "thu-hien", "phuong-vy", "khanh-chi", "ngoc-tram"],
    thaoLuan: [
      {
        tacGiaId: "thu-hien",
        noiDung: "Tối qua được 22 phút. Ngày thứ chín liên tiếp, không dám khoe to.",
        phutTruoc: 700,
      },
      {
        tacGiaId: "phuong-vy",
        noiDung:
          "Mình đứt chuỗi vì ngủ quên trên sách. Tính là có đọc không mọi người?",
        phutTruoc: 520,
      },
    ],
  },
  {
    id: "clb-trinh-tham",
    ten: "Hội không spoil",
    moTa:
      "Trinh thám và kinh dị. Luật duy nhất: mọi bình luận về nửa sau cuốn sách phải để trong phần ẩn. Vi phạm hai lần thì mời ra.",
    lich: "Tối thứ Bảy hai tuần một lần",
    sachId: "phia-sau-nghi-can-x",
    thanhVienIds: ["duc-anh", "tuan-kiet", "quang-huy"],
    thaoLuan: [
      {
        tacGiaId: "duc-anh",
        noiDung:
          "Nhắc lại luật: mọi thứ sau chương 8 phải để trong phần ẩn. Tuần trước có người quên rồi đấy.",
        phutTruoc: 4300,
      },
      {
        tacGiaId: "tuan-kiet",
        noiDung: "Đọc xong Phía sau nghi can X mà ngồi im mười phút. Không nói gì thêm.",
        phutTruoc: 900,
      },
    ],
  },
  {
    id: "clb-khoa-hoc",
    ten: "Sách khoa học cho người ngoài ngành",
    moTa:
      "Đọc sách phổ biến khoa học và cùng nhau tra lại những chỗ nghi ngờ. Ai học đúng ngành thì làm người giải thích chứ không làm người chấm điểm.",
    lich: "Sáng Chủ nhật đầu tháng",
    sachId: "sung-vi-trung-va-thep",
    thanhVienIds: ["quang-huy", "minh-triet", "hoang-nam"],
    thaoLuan: [
      {
        tacGiaId: "minh-triet",
        noiDung:
          "Chương về vi trùng có vài chỗ nay giới nghiên cứu đã nói lại. Buổi tới mình mang bài phản biện, ai muốn đọc trước thì nhắn.",
        phutTruoc: 2000,
      },
    ],
  },
  {
    id: "clb-doc-cung-con",
    ten: "Đọc cùng con",
    moTa:
      "Dành cho phụ huynh và giáo viên: chọn sách thiếu nhi, thử đọc to, rồi kể lại xem bọn trẻ phản ứng thế nào. Phần hay nhất luôn là phần kể lại.",
    lich: "Chiều thứ Bảy hằng tuần",
    sachId: "totto-chan",
    thanhVienIds: ["ngoc-tram", "lan-huong", "mai-linh"],
    thaoLuan: [
      {
        tacGiaId: "ngoc-tram",
        noiDung:
          "Đọc to Totto-chan cho lớp, tới đoạn hiệu trưởng ngồi nghe bốn tiếng thì cả lớp im phăng phắc.",
        phutTruoc: 1200,
      },
      {
        tacGiaId: "lan-huong",
        noiDung: "Con mình đòi đọc lại đúng đoạn đó ba tối liền.",
        phutTruoc: 1100,
      },
    ],
  },
  {
    id: "clb-mot-cuon-mot-tuan",
    ten: "Một tuần một cuốn",
    moTa:
      "Câu lạc bộ cho người đọc nhanh: mỗi tuần chốt một cuốn dưới ba trăm trang, tối Chủ nhật mỗi người nói đúng ba phút. Ai không đọc kịp vẫn được vào nghe.",
    lich: "Tối Chủ nhật hằng tuần",
    sachId: "nha-gia-kim",
    thanhVienIds: ["phuong-vy", "hoang-nam", "tuan-kiet", "duc-anh", "minh-triet"],
    thaoLuan: [
      {
        tacGiaId: "hoang-nam",
        noiDung: "Tuần này chốt Nhà giả kim. Ngắn, ai cũng kịp, không ai có cớ.",
        phutTruoc: 3000,
      },
      {
        tacGiaId: "phuong-vy",
        noiDung: "Ba phút của em xin dành để cãi lại câu hay được trích nhất trong sách.",
        phutTruoc: 600,
      },
    ],
  },
];
