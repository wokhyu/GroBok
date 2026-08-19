"use client";

import Link from "next/link";
import { MUC_DIEU_HUONG, mucDangMo } from "./dieuHuong";
import { NutTao } from "./NutTao";

/**
 * Vài trang không nằm trong bốn mục chính nhưng người dùng máy tính hay mở; trên
 * điện thoại chúng đi vào từ trang Cá nhân.
 */
const LOI_TAT = [
  { href: "/gia-sach", nhan: "Giá sách" },
  { href: "/thu-vien", nhan: "Sách của tôi" },
  { href: "/cai-dat", nhan: "Cài đặt" },
];

/** Thanh điều hướng dọc, chỉ hiện từ bề ngang `lg` trở lên. */
export function ThanhBenTrai({ duongDan }: { duongDan: string }) {
  const dangMo = mucDangMo(duongDan);

  return (
    <aside
      aria-label="Điều hướng chính"
      className="fixed inset-y-0 left-0 z-40 hidden w-60 shrink-0 flex-col border-r px-3 py-5 lg:flex"
      style={{ borderColor: "var(--vien)", background: "var(--nen)" }}
    >
      <Link href="/" className="mb-6 px-3 text-xl font-bold tracking-tight">
        Gro<span style={{ color: "var(--nhan)" }}>Bok</span>
      </Link>

      <NutTao kieu="ben-trai" />

      <nav>
        <ul className="flex flex-col gap-1">
          {MUC_DIEU_HUONG.map((m) => {
            const chon = dangMo?.href === m.href;
            return (
              <li key={m.href}>
                <Link
                  href={m.href}
                  aria-current={chon ? "page" : undefined}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors"
                  style={{
                    background: chon ? "var(--nen-phu)" : "transparent",
                    color: chon ? "var(--nhan)" : "var(--chu-mo)",
                  }}
                >
                  {m.icon}
                  <span>{m.nhan}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <nav aria-label="Lối tắt" className="mt-4 border-t pt-4" style={{ borderColor: "var(--vien)" }}>
        <ul className="flex flex-col gap-1">
          {LOI_TAT.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="block rounded-xl px-3 py-2 text-sm"
                style={{ color: "var(--chu-mo)" }}
              >
                {l.nhan}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto px-3 text-xs" style={{ color: "var(--chu-mo)" }}>
        Sách và dữ liệu đọc nằm trong máy bạn.
      </div>
    </aside>
  );
}
