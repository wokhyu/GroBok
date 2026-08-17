"use client";

import { useBlobUrl } from "@/hooks/useBlobUrl";
import type { Book } from "@/lib/db";

/**
 * Ảnh bìa sách. Sách không có bìa thì dựng bìa chữ từ tiêu đề — đỡ hơn hẳn một
 * ô xám trống, và vẫn phân biệt được các cuốn với nhau nhờ màu sinh từ tên sách.
 */
export function BiaSach({ sach }: { sach: Book }) {
  const url = useBlobUrl(sach.cover);

  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- ảnh là blob trong IndexedDB, next/image không xử lý được
      <img
        src={url}
        alt=""
        className="h-full w-full object-cover"
        loading="lazy"
      />
    );
  }

  const mau = mauTuChuoi(sach.title);

  return (
    <div
      className="flex h-full w-full flex-col justify-between p-3"
      style={{ background: mau.nen, color: mau.chu }}
      aria-hidden
    >
      <span className="font-serif text-sm leading-snug font-semibold line-clamp-4">
        {sach.title}
      </span>
      {sach.author && (
        <span className="text-[11px] opacity-75 line-clamp-1">
          {sach.author}
        </span>
      )}
    </div>
  );
}

/** Sinh một cặp màu ổn định từ tiêu đề, để mỗi cuốn có bìa riêng nhưng không đổi. */
function mauTuChuoi(s: string): { nen: string; chu: string } {
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = (hash * 31 + s.charCodeAt(i)) | 0;
  }
  const h = Math.abs(hash) % 360;
  return {
    nen: `hsl(${h} 42% 32%)`,
    chu: `hsl(${h} 40% 94%)`,
  };
}
