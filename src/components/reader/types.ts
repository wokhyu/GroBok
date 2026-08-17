/** Một đoạn văn đang hiển thị, kèm phần tử DOM để tô sáng nếu có. */
export interface DoanHienThi {
  text: string;
  /** PDF vẽ bằng canvas nên không có phần tử DOM cho từng đoạn. */
  el: HTMLElement | null;
}

/** Giao diện chung để trang đọc điều khiển cả trình đọc EPUB lẫn PDF. */
export interface DieuKhienDoc {
  trangTruoc(): void;
  trangSau(): void;
  /** Các đoạn nằm trong khung nhìn hiện tại, theo thứ tự đọc. */
  layDoanHienThi(): DoanHienThi[] | Promise<DoanHienThi[]>;
  toSang(el: HTMLElement | null): void;
}
