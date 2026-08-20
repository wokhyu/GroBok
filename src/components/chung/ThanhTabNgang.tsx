"use client";

import Link from "next/link";

/**
 * Dải tab gạch chân, các tab chia đều bề ngang.
 *
 * Mỗi tab là một `Link` mang tham số `?tab=` chứ không phải nút: người dùng
 * quay lại được bằng nút back của trình duyệt và chia sẻ được đúng tab.
 */
export function ThanhTabNgang({
  muc,
  dangMo,
}: {
  muc: { khoa: string; nhan: string; href: string }[];
  dangMo: string;
}) {
  return (
    <nav
      className="-mx-4 mb-4 flex"
      style={{ boxShadow: "inset 0 -1px 0 var(--vien)" }}
    >
      {muc.map((m) => {
        const mo = m.khoa === dangMo;
        return (
          <Link
            key={m.khoa}
            href={m.href}
            aria-current={mo ? "page" : undefined}
            className="flex-1 text-center text-[15px] leading-[48px] whitespace-nowrap"
            style={{
              color: mo ? "var(--chu)" : "var(--chu-mo)",
              fontWeight: mo ? 700 : 500,
              boxShadow: mo ? "inset 0 -2px 0 var(--chu)" : undefined,
            }}
          >
            {m.nhan}
          </Link>
        );
      })}
    </nav>
  );
}
