"use client";

import Link from "next/link";
import { MUC_DIEU_HUONG, mucDangMo } from "./dieuHuong";
import { NutTao } from "./NutTao";

/**
 * Thanh tab cố định dưới đáy, dùng trên điện thoại.
 *
 * Bốn mục chia đều hai bên, nút tạo nội dung nhô lên ở chính giữa — vị trí ngón
 * cái với tới dễ nhất khi cầm máy một tay.
 *
 * `pb-[env(safe-area-inset-bottom)]` chừa chỗ cho thanh vuốt của iPhone; không
 * có nó thì nhãn của tab bị thanh gạt che mất một nửa.
 */
export function ThanhTabDuoi({ duongDan }: { duongDan: string }) {
  const dangMo = mucDangMo(duongDan);
  const trai = MUC_DIEU_HUONG.slice(0, 2);
  const phai = MUC_DIEU_HUONG.slice(2);

  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      style={{
        borderColor: "var(--vien)",
        background: "color-mix(in srgb, var(--nen) 92%, transparent)",
      }}
    >
      <ul className="mx-auto flex max-w-lg items-center">
        {trai.map((m) => (
          <MucTab key={m.href} muc={m} chon={dangMo?.href === m.href} />
        ))}

        <li className="flex flex-1 justify-center">
          <NutTao kieu="tab" />
        </li>

        {phai.map((m) => (
          <MucTab key={m.href} muc={m} chon={dangMo?.href === m.href} />
        ))}
      </ul>
    </nav>
  );
}

function MucTab({
  muc,
  chon,
}: {
  muc: (typeof MUC_DIEU_HUONG)[number];
  chon: boolean;
}) {
  return (
    <li className="flex-1">
      <Link
        href={muc.href}
        aria-current={chon ? "page" : undefined}
        // min-h 56px: vùng chạm tối thiểu 44px cộng phần đệm cho nhãn.
        className="flex min-h-[56px] flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-medium"
        style={{ color: chon ? "var(--nhan)" : "var(--chu-mo)" }}
      >
        {muc.icon}
        <span>{muc.nhan}</span>
      </Link>
    </li>
  );
}
