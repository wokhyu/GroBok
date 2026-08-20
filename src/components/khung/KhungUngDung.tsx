"use client";

import { usePathname } from "next/navigation";
import { HeaderApp } from "./HeaderApp";
import { ThanhBenTrai } from "./ThanhBenTrai";
import { ThanhTabDuoi } from "./ThanhTabDuoi";

/**
 * Khung chung của mọi trang: header dính trên cùng, thanh tab dưới đáy trên
 * điện thoại, thanh bên trái từ `lg` trở lên.
 *
 * Trình đọc chiếm trọn màn hình và có thanh công cụ riêng nên được trả về trần,
 * không kèm khung nào.
 */
export function KhungUngDung({ children }: { children: React.ReactNode }) {
  const duongDan = usePathname() ?? "/";

  if (duongDan.startsWith("/doc/")) return <>{children}</>;

  const header = HEADER_TRANG[duongDan];

  return (
    <>
      <ThanhBenTrai duongDan={duongDan} />
      <div className="lg:pl-60">
        {header &&
          (header.wordmark ? (
            <HeaderApp wordmark />
          ) : (
            <HeaderApp tieuDe={header.tieuDe} />
          ))}
        {/* pb-20: chừa chỗ cho thanh tab cố định, nếu không nội dung cuối trang bị che. */}
        <main className="pb-20 lg:pb-0">{children}</main>
      </div>
      <ThanhTabDuoi duongDan={duongDan} />
    </>
  );
}

/**
 * Header của các màn chính không có nút riêng. Chỉ khớp tuyệt đối. Màn con
 * (chi tiết sách, câu lạc bộ…) và màn có nút riêng ở header (`/cong-dong`,
 * `/toi`) tự dựng `HeaderApp` của mình.
 */
const HEADER_TRANG: Record<string, { tieuDe?: string; wordmark?: boolean }> = {
  "/": { wordmark: true },
  "/kham-pha": { tieuDe: "Khám phá" },
};
