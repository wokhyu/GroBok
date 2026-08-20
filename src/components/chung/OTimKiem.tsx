"use client";

import { useEffect, useRef } from "react";

/**
 * Ô tìm kiếm dạng viên thuốc: nền chìm, không viền, kính lúp nằm trong ô.
 *
 * Dùng ở trang khám phá và mọi màn có tìm kiếm sau này, để hình dạng ô tìm ở
 * đâu cũng như nhau.
 */
export function OTimKiem({
  giaTri,
  onDoi,
  goiY = "Tìm sách, tác giả, người đọc",
  tuDongFocus = false,
}: {
  giaTri: string;
  onDoi: (v: string) => void;
  goiY?: string;
  tuDongFocus?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Chỉ focus khi trang được mở kèm yêu cầu tìm (kính lúp trên header), không
    // focus mặc định — trên điện thoại bàn phím bật lên che mất nội dung.
    if (tuDongFocus) ref.current?.focus();
  }, [tuDongFocus]);

  return (
    <div
      className="flex items-center gap-2 rounded-2xl px-4"
      style={{ background: "var(--nen-phu)" }}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5 shrink-0"
        fill="none"
        stroke="var(--chu-mo)"
        strokeWidth={1.8}
        strokeLinecap="round"
        aria-hidden
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input
        ref={ref}
        type="search"
        value={giaTri}
        onChange={(e) => onDoi(e.target.value)}
        placeholder={goiY}
        aria-label={goiY}
        className="min-h-[52px] w-full bg-transparent text-[15px] outline-none"
      />
    </div>
  );
}
