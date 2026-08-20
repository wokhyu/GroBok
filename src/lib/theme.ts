import type { Theme } from "@/lib/db";

const KHOA_LUU = "grobok-theme";

export const DANH_SACH_THEME: { gia_tri: Theme; nhan: string }[] = [
  { gia_tri: "sang", nhan: "Sáng" },
  { gia_tri: "giay", nhan: "Giấy" },
  { gia_tri: "toi", nhan: "Tối" },
];

export interface BangMau {
  nen: string;
  nenPhu: string;
  nenNoi: string;
  chu: string;
  chuMo: string;
  vien: string;
  nhan: string;
  nhanMo: string;
}

/**
 * Bảng màu của ba giao diện.
 *
 * Đây là nguồn duy nhất. `globals.css` khai báo cùng bộ giá trị này thành biến
 * CSS cho phần giao diện thường; trình đọc EPUB thì phải đọc thẳng từ đây vì
 * nội dung sách nằm trong iframe riêng, biến CSS của tài liệu cha không với tới.
 * Sửa màu thì phải sửa cả hai chỗ.
 */
export const BANG_MAU: Record<Theme, BangMau> = {
  sang: {
    nen: "#ffffff",
    nenPhu: "#f4f6f9",
    nenNoi: "#ffffff",
    chu: "#17181c",
    chuMo: "#676c78",
    vien: "#eceff3",
    nhan: "#1b64f2",
    nhanMo: "#eef3ff",
  },
  // Nền không đen tuyệt đối và chữ không trắng tinh — tương phản tối đa gây chói
  // khi đọc lâu.
  toi: {
    nen: "#16181c",
    nenPhu: "#1e2126",
    nenNoi: "#22262c",
    chu: "#d6d3cd",
    chuMo: "#9498a0",
    vien: "#2c3037",
    nhan: "#5b8cff",
    nhanMo: "#1e2a44",
  },
  giay: {
    nen: "#f4ecd8",
    nenPhu: "#ebe1c9",
    nenNoi: "#faf4e4",
    chu: "#3b3222",
    chuMo: "#635742",
    vien: "#ddd0b2",
    nhan: "#7a4f19",
    nhanMo: "#e5d5ae",
  },
};

/**
 * Đặt theme cho toàn trang.
 *
 * Ghi thêm vào localStorage vì đoạn script chặn render trong `layout.tsx` đọc
 * từ đó — IndexedDB bất đồng bộ nên không kịp áp trước khi trang vẽ lần đầu,
 * sẽ thấy chớp nền trắng.
 */
export function apDungTheme(theme: Theme): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(KHOA_LUU, theme);
  } catch {
    // Chế độ ẩn danh có thể chặn localStorage; theme vẫn áp được cho phiên này.
  }
}
