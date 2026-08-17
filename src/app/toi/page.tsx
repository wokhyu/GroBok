import { SapCo } from "@/components/khung/SapCo";

export default function TrangCaNhan() {
  return (
    <SapCo
      tieuDe="Cá nhân"
      moTa="Hồ sơ, sách để đời, ghi chép và số người theo dõi sẽ nằm ở đây. Phần thống kê đã dùng được."
      lienKet={[
        { href: "/toi/thong-ke", nhan: "Thống kê đọc" },
        { href: "/cai-dat", nhan: "Cài đặt" },
      ]}
    />
  );
}
