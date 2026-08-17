/**
 * Thể loại và nhãn tâm trạng dùng chung cho danh mục sách, màn hình chọn sở
 * thích, và bộ gợi ý. Giữ ở một chỗ để không có nơi nào tự bịa thêm mã mới.
 */

export interface Nhan {
  ma: string;
  nhan: string;
  bieuTuong: string;
}

export const THE_LOAI: Nhan[] = [
  { ma: "van-hoc-viet", nhan: "Văn học Việt Nam", bieuTuong: "🇻🇳" },
  { ma: "van-hoc-nuoc-ngoai", nhan: "Văn học nước ngoài", bieuTuong: "🌍" },
  { ma: "tan-van", nhan: "Tản văn", bieuTuong: "🍂" },
  { ma: "thieu-nhi", nhan: "Thiếu nhi", bieuTuong: "🧸" },
  { ma: "hoi-ky", nhan: "Hồi ký", bieuTuong: "📓" },
  { ma: "tam-ly", nhan: "Tâm lý", bieuTuong: "🧠" },
  { ma: "ky-nang", nhan: "Kỹ năng sống", bieuTuong: "🌱" },
  { ma: "kinh-doanh", nhan: "Kinh doanh", bieuTuong: "💼" },
  { ma: "khoa-hoc", nhan: "Khoa học", bieuTuong: "🔬" },
  { ma: "lich-su", nhan: "Lịch sử", bieuTuong: "🏛️" },
  { ma: "trinh-tham", nhan: "Trinh thám", bieuTuong: "🔎" },
  { ma: "triet-hoc", nhan: "Triết học", bieuTuong: "🕯️" },
];

export const TAM_TRANG: Nhan[] = [
  { ma: "buon", nhan: "Đang buồn", bieuTuong: "🌧️" },
  { ma: "can-dong-luc", nhan: "Cần động lực", bieuTuong: "🔥" },
  { ma: "muon-cuoi", nhan: "Muốn cười", bieuTuong: "😄" },
  { ma: "hoai-niem", nhan: "Hoài niệm", bieuTuong: "📻" },
  { ma: "to-mo", nhan: "Tò mò", bieuTuong: "🛰️" },
  { ma: "can-tinh-lang", nhan: "Cần tĩnh lặng", bieuTuong: "🍵" },
  { ma: "muon-hieu-minh", nhan: "Muốn hiểu mình", bieuTuong: "🪞" },
  { ma: "trong-tinh-yeu", nhan: "Đang yêu", bieuTuong: "💗" },
  { ma: "moi-that-bai", nhan: "Vừa vấp ngã", bieuTuong: "🩹" },
  { ma: "truoc-khi-ngu", nhan: "Trước khi ngủ", bieuTuong: "🌙" },
];

const BANG_THE_LOAI = new Map(THE_LOAI.map((t) => [t.ma, t]));
const BANG_TAM_TRANG = new Map(TAM_TRANG.map((t) => [t.ma, t]));

export function tenTheLoai(ma: string): string {
  return BANG_THE_LOAI.get(ma)?.nhan ?? ma;
}

export function tenTamTrang(ma: string): string {
  return BANG_TAM_TRANG.get(ma)?.nhan ?? ma;
}

export function bieuTuongTamTrang(ma: string): string {
  return BANG_TAM_TRANG.get(ma)?.bieuTuong ?? "📖";
}
