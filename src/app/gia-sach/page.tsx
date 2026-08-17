import { SapCo } from "@/components/khung/SapCo";

export default function TrangGiaSach() {
  return (
    <SapCo
      tieuDe="Giá sách"
      moTa="Ba trạng thái muốn đọc, đang đọc, đã đọc, cùng các giá tự tạo sẽ nằm ở đây. Sách bạn tự tải lên hiện đang ở thư viện."
      lienKet={[{ href: "/thu-vien", nhan: "Sách đã tải lên" }]}
    />
  );
}
