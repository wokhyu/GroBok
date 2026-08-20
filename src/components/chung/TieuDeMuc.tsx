"use client";

import Link from "next/link";

/**
 * Hàng tiêu đề của một mục: tên mục bên trái, liên kết "Xem tất cả" bên phải.
 *
 * Tách riêng để mọi mục trên bốn tab có cùng cỡ chữ và cùng khoảng cách —
 * trước đây mỗi trang tự viết một `h2` với lề khác nhau.
 */
export function TieuDeMuc({
  tieuDe,
  moTa,
  hrefTatCa,
  nhanTatCa = "Xem tất cả",
  phai,
}: {
  tieuDe: string;
  moTa?: string;
  hrefTatCa?: string;
  nhanTatCa?: string;
  /** Thay chỗ của liên kết "Xem tất cả" khi mục cần một nút riêng. */
  phai?: React.ReactNode;
}) {
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[17px] leading-snug font-bold">{tieuDe}</h2>
        {phai ??
          (hrefTatCa && (
            <Link
              href={hrefTatCa}
              className="inline-flex min-h-11 shrink-0 items-center text-[13px]"
              style={{ color: "var(--chu-mo)" }}
            >
              {nhanTatCa}
            </Link>
          ))}
      </div>
      {moTa && (
        <p className="text-[13px]" style={{ color: "var(--chu-mo)" }}>
          {moTa}
        </p>
      )}
    </div>
  );
}
