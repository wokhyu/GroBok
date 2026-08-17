import { SapCo } from "@/components/khung/SapCo";

export default function TrangChu() {
  return (
    <SapCo
      tieuDe="Trang chủ"
      moTa="Nơi này sắp có: sách đang đọc dở, tiến độ mục tiêu hôm nay, đồng hồ đọc và vài bài mới từ cộng đồng. Hiện tại bạn vào thẳng các mục bên dưới."
      lienKet={[
        { href: "/thu-vien", nhan: "Sách đã tải lên" },
        { href: "/toi/thong-ke", nhan: "Thống kê đọc" },
        { href: "/cai-dat", nhan: "Cài đặt" },
      ]}
    />
  );
}
