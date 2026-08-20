"use client";

import { TieuDeMuc } from "@/components/chung/TieuDeMuc";

/**
 * Khối cuộn ngang có tiêu đề, dùng chung cho hàng thử thách, câu lạc bộ và
 * "sách để đời" ở trang chủ.
 *
 * Vùng cuộn tràn ra sát mép màn hình rồi chừa lại lề bằng padding, nhờ vậy ở
 * bề ngang 375px thẻ cuối vẫn ló ra một chút để người dùng biết còn kéo được.
 */
export function HangNgang({
  tieuDe,
  moTa,
  hrefTatCa,
  nhanTatCa = "Xem tất cả",
  children,
}: {
  tieuDe: string;
  moTa?: string;
  hrefTatCa?: string;
  nhanTatCa?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-6">
      <TieuDeMuc
        tieuDe={tieuDe}
        moTa={moTa}
        hrefTatCa={hrefTatCa}
        nhanTatCa={nhanTatCa}
      />
      <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2">
        {children}
      </ul>
    </section>
  );
}
