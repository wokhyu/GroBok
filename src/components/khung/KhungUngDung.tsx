"use client";

import { usePathname } from "next/navigation";
import { ThanhBenTrai } from "./ThanhBenTrai";
import { ThanhTabDuoi } from "./ThanhTabDuoi";

/**
 * Khung chung của mọi trang: thanh tab dưới đáy trên điện thoại, thanh bên trái
 * từ `lg` trở lên.
 *
 * Trình đọc chiếm trọn màn hình và có thanh công cụ riêng nên được trả về trần,
 * không kèm khung nào.
 */
export function KhungUngDung({ children }: { children: React.ReactNode }) {
  const duongDan = usePathname() ?? "/";

  if (duongDan.startsWith("/doc/")) return <>{children}</>;

  return (
    <>
      <ThanhBenTrai duongDan={duongDan} />
      {/* pb-20: chừa chỗ cho thanh tab cố định, nếu không nội dung cuối trang bị che. */}
      <main className="pb-20 lg:pb-0 lg:pl-60">{children}</main>
      <ThanhTabDuoi duongDan={duongDan} />
    </>
  );
}
