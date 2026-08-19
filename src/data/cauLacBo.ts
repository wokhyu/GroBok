/**
 * Câu lạc bộ đọc sách mẫu. Nhân vật và lịch sinh hoạt đều là hư cấu.
 *
 * `sachId` là cuốn câu lạc bộ đang đọc chung trong kỳ này; `lib/seed.ts` gắn
 * tiền tố `dm:` khi nạp.
 */

export interface TinNhanMau {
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
  /** Người lập nhóm, luôn nằm trong `thanhVienIds`. */
  quanTriId: string;
  thanhVienIds: string[];
  /** Nội quy hiện thành khối riêng ở tab Trang chủ, giữ nguyên xuống dòng. */
  noiQuy: string;
  hashtag: string[];
  /** Dòng chat của nhóm, cũ nhất trước. */
  chat?: TinNhanMau[];
}

export const CAU_LAC_BO_MAU: CauLacBoMau[] = [
  {
    id: "clb-van-hoc-viet",
    ten: "Đọc lại văn học Việt",
    moTa:
      "Mỗi tháng một tác phẩm trong nước, ưu tiên những cuốn hồi phổ thông ai cũng học nhưng chưa ai đọc hết. Buổi sinh hoạt chỉ bàn về văn bản, không bàn về đề thi.",
    lich: "Tối thứ Năm cuối tháng",
    quanTriId: "ba-tuan",
    hashtag: ["van-hoc-viet", "doc-cham", "sach-giao-khoa"],
    noiQuy: "1. Đọc tới đâu bàn tới đó, không tra tóm tắt trên mạng rồi vào nói như đã đọc.\n2. Chê sách thoải mái, chê người đọc thì không.\n3. Trích dẫn nhớ ghi số trang để mọi người dò lại.",
    sachId: "song-mon",
    thanhVienIds: ["mai-linh", "ba-tuan", "ngoc-tram", "khanh-chi"],
    chat: [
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
    quanTriId: "lan-huong",
    hashtag: ["doc-moi-toi", "chuoi-ngay", "doc-it-ma-deu"],
    noiQuy: "1. Mỗi tối vào báo số phút, không cần báo tên sách.\n2. Đứt chuỗi thì kể lý do, không ai phạt ai.\n3. Không rủ nhau thức khuya để đọc cho đủ chỉ tiêu.",
    thanhVienIds: ["lan-huong", "thu-hien", "phuong-vy", "khanh-chi", "ngoc-tram"],
    chat: [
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
    quanTriId: "duc-anh",
    hashtag: ["trinh-tham", "kinh-di", "khong-spoil"],
    noiQuy: "1. Mọi chi tiết sau chương 8 phải để trong phần ẩn.\n2. Đoán hung thủ được, khẳng định hung thủ thì không.\n3. Vi phạm hai lần thì mời ra khỏi nhóm.",
    sachId: "phia-sau-nghi-can-x",
    thanhVienIds: ["duc-anh", "tuan-kiet", "quang-huy"],
    chat: [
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
    quanTriId: "minh-triet",
    hashtag: ["khoa-hoc-thuong-thuc", "hoi-gi-cung-duoc"],
    noiQuy: "1. Hỏi câu cơ bản là bình thường, cười người hỏi mới là lạ.\n2. Dẫn số liệu thì kèm nguồn.\n3. Người trong ngành vào để giải thích, không phải để chấm điểm.",
    sachId: "sung-vi-trung-va-thep",
    thanhVienIds: ["quang-huy", "minh-triet", "hoang-nam"],
    chat: [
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
    quanTriId: "ngoc-tram",
    hashtag: ["sach-thieu-nhi", "doc-to", "cha-me-va-giao-vien"],
    noiQuy: "1. Kể lại phản ứng của bọn trẻ, đừng chỉ tóm tắt nội dung sách.\n2. Không đăng ảnh mặt trẻ em, kể cả con mình.\n3. Sách gây tranh cãi vẫn bàn được, miễn nói rõ vì sao.",
    sachId: "totto-chan",
    thanhVienIds: ["ngoc-tram", "lan-huong", "mai-linh"],
    chat: [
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
    quanTriId: "hoang-nam",
    hashtag: ["doc-nhanh", "moi-tuan-mot-cuon", "duoi-300-trang"],
    noiQuy: "1. Chốt sách vào tối thứ Hai, sau đó không đổi.\n2. Mỗi người nói đúng ba phút, quá giờ là bị cắt.\n3. Chưa đọc kịp vẫn vào nghe được, chỉ xin đừng hỏi kết thúc.",
    sachId: "nha-gia-kim",
    thanhVienIds: ["phuong-vy", "hoang-nam", "tuan-kiet", "duc-anh", "minh-triet"],
    chat: [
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
