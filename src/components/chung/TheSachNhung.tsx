"use client";

import Link from "next/link";
import { BiaSach } from "@/components/chung/BiaSach";
import { SaoDiem } from "@/components/chung/SaoDiem";
import { duongDanSach, type SachHienThi } from "@/lib/sachRef";

/**
 * Thẻ sách nằm trong một bài đăng: bìa nhỏ bên trái, tên và tác giả bên phải.
 *
 * Khác `TheSach` ở chỗ nằm ngang và có nền riêng, để trong dòng bài viết người
 * đọc thấy ngay đâu là chữ của người đăng, đâu là cuốn sách được nhắc tới.
 */
export function TheSachNhung({
  sach,
  diem,
  nhan,
}: {
  sach: SachHienThi;
  /** Điểm người đăng tự chấm, 1..5. */
  diem?: number;
  /** Nhãn nhỏ dưới tên sách, ví dụ "Đang đọc". */
  nhan?: string;
}) {
  return (
    <Link
      href={duongDanSach(sach)}
      className="mt-3 flex gap-3 rounded-xl p-3"
      style={{ background: "var(--nen-phu)" }}
    >
      <span
        className="block h-[84px] w-14 shrink-0 overflow-hidden rounded-md ring-1"
        style={{ ["--tw-ring-color" as string]: "var(--vien)" }}
      >
        <BiaSach title={sach.title} author={sach.author} cover={sach.cover} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{sach.title}</span>
        <span
          className="block truncate text-sm"
          style={{ color: "var(--chu-mo)" }}
        >
          {sach.author}
        </span>

        {diem ? (
          <span className="mt-1 block">
            <SaoDiem diem={diem} co={15} />
          </span>
        ) : null}

        {nhan && (
          <span
            className="mt-1 inline-block rounded-md px-2 py-0.5 text-xs font-medium"
            style={{ background: "var(--nhan-mo)", color: "var(--nhan)" }}
          >
            {nhan}
          </span>
        )}
      </span>
    </Link>
  );
}
