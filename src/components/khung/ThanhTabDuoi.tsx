"use client";

import Link from "next/link";
import { MUC_DIEU_HUONG, mucDangMo } from "./dieuHuong";

/**
 * Thanh tab cố định dưới đáy, dùng trên điện thoại.
 *
 * `pb-[env(safe-area-inset-bottom)]` chừa chỗ cho thanh vuốt của iPhone; không
 * có nó thì nhãn của tab bị thanh gạt che mất một nửa.
 */
export function ThanhTabDuoi({ duongDan }: { duongDan: string }) {
  const dangMo = mucDangMo(duongDan);

  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      style={{
        borderColor: "var(--vien)",
        background: "color-mix(in srgb, var(--nen) 92%, transparent)",
      }}
    >
      <ul className="mx-auto flex max-w-lg">
        {MUC_DIEU_HUONG.map((m) => {
          const chon = dangMo?.href === m.href;
          return (
            <li key={m.href} className="flex-1">
              <Link
                href={m.href}
                aria-current={chon ? "page" : undefined}
                // min-h 56px: vùng chạm tối thiểu 44px cộng phần đệm cho nhãn.
                className="flex min-h-[56px] flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-medium"
                style={{ color: chon ? "var(--nhan)" : "var(--chu-mo)" }}
              >
                {m.icon}
                <span>{m.nhan}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
