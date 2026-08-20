"use client";

import Link from "next/link";
import { BiaSach } from "@/components/chung/BiaSach";

/**
 * Lưới sách dùng chung. Để ở đây để khám phá, giá sách và hồ sơ có cùng một mật
 * độ cột, thay vì mỗi trang tự đoán một kiểu.
 */
export const LUOI_SACH =
  "grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5";

/** Một ô sách trong lưới: bìa, tên, và một dòng phụ do trang gọi quyết định. */
export function TheSach({
  href,
  title,
  author,
  cover,
  phu,
  huyHieu,
  tienDo,
  rong,
}: {
  href: string;
  title: string;
  author?: string;
  cover?: Blob;
  /** Dòng chữ nhỏ dưới tên sách; bỏ trống thì hiện tên tác giả. */
  phu?: string;
  /** Nhãn nhỏ góc trên bìa, ví dụ trạng thái đọc. */
  huyHieu?: string;
  /** 0..1, vẽ thành vạch tiến độ dưới đáy bìa. */
  tienDo?: number;
  /** Bề ngang cố định, tính bằng pixel — dùng khi thẻ nằm trong hàng cuộn ngang. */
  rong?: number;
}) {
  return (
    <Link
      href={href}
      className="block shrink-0"
      style={rong ? { width: rong } : undefined}
    >
      <div
        className="relative aspect-[2/3] overflow-hidden rounded-xl"
        style={{ boxShadow: "0 2px 8px rgba(15,23,42,.12)" }}
      >
        <BiaSach title={title} author={author} cover={cover} />

        {huyHieu && (
          <span
            className="absolute top-1 left-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium"
            style={{ background: "var(--nen-noi)", color: "var(--chu)" }}
          >
            {huyHieu}
          </span>
        )}

        {tienDo !== undefined && tienDo > 0 && (
          <div
            className="absolute inset-x-0 bottom-0 h-1"
            style={{ background: "rgba(0,0,0,.25)" }}
          >
            <div
              className="h-full"
              style={{
                width: `${Math.round(tienDo * 100)}%`,
                background: "var(--nhan)",
              }}
            />
          </div>
        )}
      </div>

      <p className="mt-2 line-clamp-2 text-sm font-semibold">{title}</p>
      <p className="line-clamp-1 text-[13px]" style={{ color: "var(--chu-mo)" }}>
        {phu ?? author}
      </p>
    </Link>
  );
}
