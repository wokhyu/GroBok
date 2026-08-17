"use client";

import Link from "next/link";
import { MUC_DIEU_HUONG, mucDangMo } from "./dieuHuong";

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

      <div className="mt-auto px-3 text-xs" style={{ color: "var(--chu-mo)" }}>
        Sách và dữ liệu đọc nằm trong máy bạn.
      </div>
    </aside>
  );
}
