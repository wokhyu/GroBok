import { SapCo } from "@/components/khung/SapCo";

export default function TrangKhamPha() {
  return (
    <SapCo
      tieuDe="Khám phá"
      moTa="Tìm sách trong danh mục, lọc theo thể loại và gợi ý theo tâm trạng sẽ nằm ở đây."
      lienKet={[{ href: "/thu-vien", nhan: "Sách đã tải lên" }]}
    />
  );
}
