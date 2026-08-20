/**
 * Thông báo mẫu.
 *
 * Cùng lối với bảng tin: toàn bộ là nhân vật hư cấu của dự án, mốc thời gian
 * lưu dạng `phutTruoc` để lúc nào mở app cũng thấy vừa mới xảy ra. Màn hình
 * thông báo có ghi rõ đây là dữ liệu mẫu.
 */

import type { KieuThongBao } from "@/lib/db";

export interface ThongBaoMau {
  id: string;
  kieu: KieuThongBao;
  tuNguoiId?: string;
  href: string;
  noiDung?: string;
  phutTruoc: number;
}

export const THONG_BAO_MAU: ThongBaoMau[] = [
  {
    id: "tb-01",
    kieu: "thich",
    tuNguoiId: "mai-linh",
    href: "/cong-dong",
    noiDung: "Ghi chép của bạn về một cuốn vừa đọc xong",
    phutTruoc: 12,
  },
  {
    id: "tb-02",
    kieu: "binh-luan",
    tuNguoiId: "quang-huy",
    href: "/cong-dong",
    noiDung: "Đoạn này mình cũng gạch chân, đọc lại vẫn thấy đúng.",
    phutTruoc: 46,
  },
  {
    id: "tb-03",
    kieu: "chat-clb",
    tuNguoiId: "thu-hien",
    href: "/cong-dong/clb/clb-van-hoc-viet?tab=chat",
    noiDung: "Tối nay mọi người đọc tới chương mấy rồi?",
    phutTruoc: 95,
  },
  {
    id: "tb-04",
    kieu: "theo-doi",
    tuNguoiId: "ngoc-tram",
    href: "/nguoi-dung/ngoc-tram",
    phutTruoc: 260,
  },
  {
    id: "tb-05",
    kieu: "thach-thuc",
    tuNguoiId: "duc-anh",
    href: "/thach-thuc/tt-hai-muoi-phut-moi-toi",
    noiDung: "Hai mươi phút mỗi tối",
    phutTruoc: 1500,
  },
];
