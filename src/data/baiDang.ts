/**
 * Bài đăng mẫu cho bảng tin cộng đồng.
 *
 * Toàn bộ là văn bản hư cấu do dự án tự viết. Giọng điệu cố tình khác nhau
 * giữa các nhân vật: có người viết dài, có người viết một câu cụt.
 *
 * Mốc thời gian lưu dưới dạng `phutTruoc` chứ không phải timestamp tuyệt đối —
 * dữ liệu nạp lúc nào thì bảng tin mới tới lúc đó, thay vì luôn hiện "3 năm trước".
 */

import type { KieuBaiDang } from "@/lib/ghiChep";

export interface BinhLuanMau {
  tacGiaId: string;
  noiDung: string;
  phutTruoc: number;
}

export interface BaiDangMau {
  id: string;
  tacGiaId: string;
  /** Id sách trong `SACH_MAU`. Bỏ trống nếu bài không gắn với cuốn nào. */
  sachId?: string;
  kieu: KieuBaiDang;
  noiDung: string;
  phutTruoc: number;
  thich: number;
  binhLuan?: BinhLuanMau[];
  /** Thẻ trong thân bài; dùng để nối bài với thử thách cùng tên thẻ. */
  hashtag?: string[];
}

export const BAI_DANG_MAU: BaiDangMau[] = [
  {
    id: "bd-01",
    tacGiaId: "mai-linh",
    sachId: "canh-dong-bat-tan",
    kieu: "trich-doan",
    noiDung:
      "Có những buổi chiều nước ròng, nhìn ra bờ kinh chỉ thấy bùn, mà vẫn ngồi nhìn được rất lâu.",
    phutTruoc: 24,
    thich: 18,
    binhLuan: [
      {
        tacGiaId: "ba-tuan",
        noiDung: "Chị Tư viết cảnh nào cũng ra mùi sông nước.",
        phutTruoc: 12,
      },
    ],
  },
  {
    id: "bd-02",
    tacGiaId: "quang-huy",
    sachId: "sapiens",
    kieu: "cam-nhan",
    noiDung:
      "Đọc lại chương về cách mạng nông nghiệp lần thứ hai và vẫn thấy khó chịu y như lần đầu. Ý là loài lúa mì đã thuần hoá con người chứ không phải ngược lại — chúng ta bỏ săn bắt hái lượm để đổi lấy ngày làm mười tiếng và một chế độ ăn nghèo hơn. Không biết nên gọi đó là tiến bộ theo nghĩa nào.",
    phutTruoc: 55,
    thich: 31,
    binhLuan: [
      {
        tacGiaId: "minh-triet",
        noiDung:
          "Chỗ đó tác giả nói rõ là tính theo thành công của loài chứ không phải hạnh phúc cá thể. Hai thước đo khác nhau nên đọc thấy nghịch.",
        phutTruoc: 40,
      },
      {
        tacGiaId: "quang-huy",
        noiDung: "Ừ, mà đúng là mình cứ mặc định hai cái đó đi cùng nhau.",
        phutTruoc: 33,
      },
    ],
  },
  {
    id: "bd-03",
    tacGiaId: "thu-hien",
    sachId: "hoang-tu-be",
    kieu: "mot-dong",
    noiDung: "Đọc lần thứ tư, lần này khóc ở chỗ con cáo.",
    phutTruoc: 90,
    thich: 44,
  },
  {
    id: "bd-04",
    tacGiaId: "duc-anh",
    sachId: "phia-sau-nghi-can-x",
    kieu: "cam-nhan",
    noiDung:
      "Không spoil gì đâu, nhưng ai đọc rồi thì biết là hai mươi trang cuối làm mình phải lật ngược lại từ đầu để xem mình đã bỏ sót cái gì. Đọc trinh thám mười năm chưa gặp cú lừa nào tử tế như vậy.",
    phutTruoc: 140,
    thich: 27,
    binhLuan: [
      {
        tacGiaId: "tuan-kiet",
        noiDung: "Đang đọc dở, thấy comment này lại càng muốn đọc nhanh.",
        phutTruoc: 100,
      },
    ],
  },
  {
    id: "bd-05",
    tacGiaId: "ngoc-tram",
    sachId: "totto-chan",
    kieu: "cam-nhan",
    noiDung:
      "Đoạn thầy hiệu trưởng ngồi nghe Totto-chan nói suốt bốn tiếng trong ngày đầu tiên, mình đọc mà thấy xấu hổ. Đi dạy tám năm rồi, chưa lần nào để một đứa trẻ nói hết ý mà không cắt ngang.",
    phutTruoc: 200,
    thich: 52,
    binhLuan: [
      {
        tacGiaId: "lan-huong",
        noiDung: "Ở nhà cũng vậy chị ạ. Cứ nghe được ba câu là bắt đầu sốt ruột.",
        phutTruoc: 165,
      },
      {
        tacGiaId: "khanh-chi",
        noiDung: "Cuốn này nên phát cho phụ huynh chứ không phải cho trẻ con.",
        phutTruoc: 150,
      },
    ],
  },
  {
    id: "bd-06",
    tacGiaId: "hoang-nam",
    sachId: "thoi-quen-nguyen-tu",
    kieu: "mot-dong",
    noiDung: "Bỏ mục tiêu, sửa hệ thống. Đọc xong đi dọn bàn làm việc luôn.",
    phutTruoc: 260,
    thich: 21,
  },
  {
    id: "bd-07",
    tacGiaId: "ba-tuan",
    sachId: "noi-buon-chien-tranh",
    kieu: "trich-doan",
    noiDung:
      "Ký ức không xếp theo thứ tự nào cả, nó chỉ ập tới, và mỗi lần ập tới thì mọi thứ khác phải nhường chỗ.",
    phutTruoc: 320,
    thich: 38,
  },
  {
    id: "bd-08",
    tacGiaId: "phuong-vy",
    sachId: "tuoi-tre-dang-gia",
    kieu: "cam-nhan",
    noiDung:
      "Nhiều chỗ hơi giống lời khuyên chung chung, nhưng phần nói về việc đọc thì mình giữ lại. Đại ý là đọc mà không ghi thì sáu tháng sau còn lại đúng cái cảm giác đã từng đọc.",
    phutTruoc: 400,
    thich: 14,
  },
  {
    id: "bd-09",
    tacGiaId: "khanh-chi",
    sachId: "mieng-ngon-ha-noi",
    kieu: "mot-dong",
    noiDung: "Cấm đọc lúc đói. Mình vừa phạm luật và vừa đặt bún chả.",
    phutTruoc: 470,
    thich: 63,
    binhLuan: [
      {
        tacGiaId: "mai-linh",
        noiDung: "Chương cốm Vòng còn nguy hiểm hơn.",
        phutTruoc: 430,
      },
    ],
  },
  {
    id: "bd-10",
    tacGiaId: "minh-triet",
    sachId: "1984",
    kieu: "trich-doan",
    noiDung:
      "Ai kiểm soát quá khứ thì kiểm soát tương lai; ai kiểm soát hiện tại thì kiểm soát quá khứ.",
    phutTruoc: 560,
    thich: 47,
    binhLuan: [
      {
        tacGiaId: "quang-huy",
        noiDung: "Câu này bị trích nhiều tới mức người ta quên nó nằm trong chương nào.",
        phutTruoc: 500,
      },
    ],
  },
  {
    id: "bd-11",
    tacGiaId: "tuan-kiet",
    sachId: "rung-na-uy",
    kieu: "cam-nhan",
    noiDung:
      "Đọc lần đầu năm mười chín tuổi thấy buồn kiểu lãng mạn. Đọc lại năm ba mươi thấy đây là cuốn sách về việc người ta bỏ lại nhau, và ai còn sống thì phải học cách sống tiếp. Cùng một quyển mà hai cuốn khác nhau.",
    phutTruoc: 700,
    thich: 55,
  },
  {
    id: "bd-12",
    tacGiaId: "lan-huong",
    kieu: "chia-se",
    noiDung:
      "Hôm nay đọc được đúng mười hai phút trước khi thằng bé út dậy. Vẫn tính là một ngày trong chuỗi nhé.",
    phutTruoc: 780,
    thich: 29,
    binhLuan: [
      {
        tacGiaId: "ngoc-tram",
        noiDung: "Mười hai phút mỗi ngày trong một năm là hơn bảy mươi tiếng đấy chị.",
        phutTruoc: 760,
      },
    ],
  },
  {
    id: "bd-13",
    tacGiaId: "mai-linh",
    sachId: "truyen-kieu",
    kieu: "mot-dong",
    noiDung: "Mỗi năm đọc lại một lần, năm nay dừng lâu nhất ở đoạn báo ân báo oán.",
    phutTruoc: 900,
    thich: 33,
  },
  {
    id: "bd-14",
    tacGiaId: "duc-anh",
    sachId: "co-gai-tren-tau",
    kieu: "mot-dong",
    noiDung: "Người kể chuyện say rượu là mẹo hay, nhưng dùng hơi lâu thành mệt.",
    phutTruoc: 1020,
    thich: 11,
  },
  {
    id: "bd-15",
    tacGiaId: "thu-hien",
    sachId: "khi-hoi-tho-hoa-thinh-khong",
    kieu: "cam-nhan",
    noiDung:
      "Phần vợ tác giả viết ở cuối sách mới là chỗ mình đọc lâu nhất. Cả cuốn là một người đang tìm cách hiểu cái chết của chính mình, rồi người ở lại viết nốt đoạn anh ấy không kịp viết.",
    phutTruoc: 1150,
    thich: 71,
    binhLuan: [
      {
        tacGiaId: "khanh-chi",
        noiDung: "Đọc xong nằm im hai mươi phút không làm gì được.",
        phutTruoc: 1100,
      },
      {
        tacGiaId: "phuong-vy",
        noiDung: "Em để dành cuốn này mãi chưa dám mở.",
        phutTruoc: 1050,
      },
    ],
  },
  {
    id: "bd-16",
    tacGiaId: "quang-huy",
    sachId: "tu-duy-nhanh-va-cham",
    kieu: "cam-nhan",
    noiDung:
      "Sách dày nhưng đọc theo chương rời được. Mình đọc mỗi sáng một thí nghiệm, hai tháng thì hết, và hiệu ứng neo thì thấy ngay trong lúc đi mua đồ.",
    phutTruoc: 1300,
    thich: 26,
  },
  {
    id: "bd-17",
    tacGiaId: "ngoc-tram",
    sachId: "de-men",
    kieu: "trich-doan",
    noiDung:
      "Ở đời mà có thói hung hăng bậy bạ, có óc mà không biết nghĩ, sớm muộn rồi cũng mang vạ vào mình.",
    phutTruoc: 1450,
    thich: 40,
  },
  {
    id: "bd-18",
    tacGiaId: "ba-tuan",
    sachId: "song-mon",
    kieu: "cam-nhan",
    noiDung:
      "Không có biến cố nào lớn trong cả cuốn. Nhân vật chỉ đơn giản là mỗi ngày kém đi một chút, và tự biết mình đang kém đi. Nam Cao viết cái sự mòn ấy đúng đến mức khó đọc liền một mạch.",
    phutTruoc: 1600,
    thich: 34,
  },
  {
    id: "bd-19",
    tacGiaId: "hoang-nam",
    sachId: "nha-lanh-dao-khong-chuc-danh",
    kieu: "mot-dong",
    noiDung: "Làm bản nhỏ nhất, đưa cho mười người dùng thật, rồi mới bàn tiếp.",
    phutTruoc: 1750,
    thich: 17,
  },
  {
    id: "bd-20",
    tacGiaId: "minh-triet",
    sachId: "di-tim-le-song",
    kieu: "trich-doan",
    noiDung:
      "Người ta có thể lấy đi của một người mọi thứ, trừ quyền chọn thái độ của mình trước hoàn cảnh.",
    phutTruoc: 1900,
    thich: 88,
    binhLuan: [
      {
        tacGiaId: "thu-hien",
        noiDung: "Câu này mình dán trên bàn làm việc gần một năm rồi.",
        phutTruoc: 1850,
      },
    ],
  },
  {
    id: "bd-21",
    tacGiaId: "phuong-vy",
    sachId: "bat-tre-dong-xanh",
    kieu: "cam-nhan",
    noiDung:
      "Nửa đầu thấy Holden khó ưa thật sự, cứ chê hết người này tới người khác. Tới đoạn nói chuyện với em gái mới hiểu là cậu ta đang sợ chứ không phải đang ngạo.",
    phutTruoc: 2100,
    thich: 23,
  },
  {
    id: "bd-22",
    tacGiaId: "tuan-kiet",
    sachId: "nguoi-dan-ong-ten-ove",
    kieu: "mot-dong",
    noiDung: "Cười được ba chương rồi bắt đầu thấy nghẹn. Cảnh báo trước.",
    phutTruoc: 2300,
    thich: 49,
  },
  {
    id: "bd-23",
    tacGiaId: "khanh-chi",
    kieu: "chia-se",
    noiDung:
      "Tuần này đọc được 4 tiếng 20 phút, nhiều nhất từ đầu năm. Bí quyết là để điện thoại ở phòng khác chứ không có gì thần kỳ.",
    phutTruoc: 2500,
    thich: 36,
    binhLuan: [
      {
        tacGiaId: "hoang-nam",
        noiDung: "Cách này đơn giản mà mình mãi không làm nổi.",
        phutTruoc: 2450,
      },
    ],
  },
  {
    id: "bd-24",
    tacGiaId: "mai-linh",
    sachId: "thuong-nho-muoi-hai",
    kieu: "cam-nhan",
    noiDung:
      "Đọc đúng tháng nào thì mở chương tháng đó, cả năm mới hết một cuốn. Cách đọc này chậm nhưng hợp với sách, vì Vũ Bằng viết theo nhịp thời tiết chứ không theo cốt truyện.",
    phutTruoc: 2800,
    thich: 42,
  },
  {
    id: "bd-25",
    tacGiaId: "ngoc-tram",
    sachId: "vua-nham-mat",
    kieu: "trich-doan",
    noiDung:
      "Nhắm mắt lại rồi gọi tên từng bông hoa, gọi đúng thì mở mắt ra hoa vẫn ở đó, chỉ khác là mình đã biết nó.",
    phutTruoc: 3100,
    thich: 30,
  },
  {
    id: "bd-26",
    tacGiaId: "duc-anh",
    sachId: "tiem-tap-hoa-namiya",
    kieu: "cam-nhan",
    noiDung:
      "Higashino viết trinh thám quen tay nên cuốn này dù không có án mạng vẫn cứ gài chi tiết như đang gài chứng cứ. Đọc tới chương cuối mới thấy mấy lá thư rời rạc nối vào nhau chặt cỡ nào.",
    phutTruoc: 3400,
    thich: 45,
  },
  {
    id: "bd-27",
    tacGiaId: "lan-huong",
    sachId: "cho-toi-xin-mot-ve",
    kieu: "mot-dong",
    noiDung: "Đọc cho con nghe, kết quả là mẹ cười nhiều hơn con.",
    phutTruoc: 3700,
    thich: 39,
  },
  {
    id: "bd-28",
    tacGiaId: "minh-triet",
    sachId: "hanh-trinh-ve-phuong-dong",
    kieu: "cam-nhan",
    noiDung:
      "Đọc phần đầu thì thấy giống ký sự, đọc tiếp thì rõ là sách về niềm tin nhiều hơn về Ấn Độ. Ai muốn tìm khảo cứu chính xác sẽ thất vọng, ai đọc để soi lại mình thì được nhiều.",
    phutTruoc: 4000,
    thich: 28,
  },
  {
    id: "bd-29",
    tacGiaId: "ba-tuan",
    sachId: "nhat-ky-dang-thuy-tram",
    kieu: "mot-dong",
    noiDung: "Không phải sách để bình luận. Đọc xong chỉ muốn ngồi yên.",
    phutTruoc: 4400,
    thich: 76,
  },
  {
    id: "bd-30",
    tacGiaId: "thu-hien",
    sachId: "neu-gap-nguoi-ay",
    kieu: "trich-doan",
    noiDung:
      "Có những người đi rồi vẫn để lại thói quen của họ trong nhà mình, và mình cứ giữ thói quen đó thêm vài năm nữa.",
    phutTruoc: 4800,
    thich: 51,
  },
  {
    id: "bd-31",
    tacGiaId: "quang-huy",
    sachId: "gen-vi-ky",
    kieu: "mot-dong",
    noiDung: "Tên sách gây hiểu lầm nhất ngành sinh học phổ thông.",
    phutTruoc: 5200,
    thich: 22,
    binhLuan: [
      {
        tacGiaId: "minh-triet",
        noiDung: "Chính tác giả cũng nói ông ấy tiếc vì đặt tên như vậy.",
        phutTruoc: 5100,
      },
    ],
  },
  {
    id: "bd-32",
    tacGiaId: "hoang-nam",
    kieu: "chia-se",
    noiDung:
      "Đặt lại mục tiêu xuống 20 phút một ngày thay vì 60. Ba tuần liền không đứt, lần đầu tiên làm được như vậy.",
    phutTruoc: 5600,
    thich: 41,
  },
  {
    id: "bd-33",
    tacGiaId: "khanh-chi",
    kieu: "hoi-sach",
    noiDung:
      "Mọi người gợi ý giúp em một cuốn đọc được trên xe buýt với ạ. Em say xe nên cần loại chương ngắn, đọc mười phút bỏ xuống vẫn không mất mạch.",
    phutTruoc: 90,
    thich: 12,
    binhLuan: [
      {
        tacGiaId: "ba-tuan",
        noiDung: "Truyện ngắn Nguyễn Huy Thiệp đi bạn, mỗi truyện gọn một chặng.",
        phutTruoc: 70,
      },
      {
        tacGiaId: "phuong-vy",
        noiDung: "Mình hay đọc tản văn trên xe, dễ vào hơn tiểu thuyết nhiều.",
        phutTruoc: 55,
      },
    ],
  },
  {
    id: "bd-34",
    tacGiaId: "tuan-kiet",
    kieu: "hoi-sach",
    noiDung:
      "Có ai biết cuốn nào nói về nghề lập trình mà không phải sách kỹ thuật không? Kiểu chuyện nghề, người thật việc thật ấy.",
    phutTruoc: 340,
    thich: 9,
  },
  {
    id: "bd-35",
    tacGiaId: "phuong-vy",
    kieu: "hoi-sach",
    noiDung:
      "Sắp có chuyến tàu mười bảy tiếng. Xin một cuốn dày, đọc chậm được, càng buồn càng tốt.",
    phutTruoc: 900,
    thich: 15,
    binhLuan: [
      {
        tacGiaId: "ngoc-tram",
        noiDung: "Sống mòn. Đúng chuẩn buồn mà không bi luỵ.",
        phutTruoc: 860,
      },
    ],
  },
  {
    id: "bd-36",
    tacGiaId: "phuong-vy",
    sachId: "canh-dong-bat-tan",
    kieu: "chia-se",
    noiDung:
      "Cuốn thứ nhất trong tháng đã xong. #thang-nay-ba-cuon Hai cuốn nữa, chắc chọn loại mỏng cho chắc ăn.",
    phutTruoc: 400,
    thich: 19,
    hashtag: ["thang-nay-ba-cuon"],
  },
  {
    id: "bd-37",
    tacGiaId: "thu-hien",
    kieu: "mot-dong",
    noiDung: "Tối nay đọc đủ hai mươi phút, không nhiều nhưng không đứt. #hai-muoi-phut-moi-toi",
    phutTruoc: 200,
    thich: 23,
    hashtag: ["hai-muoi-phut-moi-toi"],
  },
];
