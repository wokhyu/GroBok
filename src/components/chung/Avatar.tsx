"use client";

import { useBlobUrl } from "@/hooks/useBlobUrl";

/**
 * Ảnh đại diện tròn.
 *
 * Chưa ai trong app có ảnh thật nên mặc định là chữ cái đầu của tên trên nền
 * màu sinh từ chính tên đó — cùng lối với bìa sách chữ, để hai người khác tên
 * không bao giờ ra cùng một ô xám.
 */
export function Avatar({
  ten,
  anh,
  co = 44,
}: {
  ten: string;
  anh?: Blob;
  /** Đường kính tính bằng pixel. */
  co?: number;
}) {
  const url = useBlobUrl(anh);
  const mau = mauTuTen(ten);
  const chuDau = (ten.trim()[0] ?? "?").toUpperCase();

  return (
    <span
      className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold select-none"
      style={{
        width: co,
        height: co,
        background: url ? "transparent" : mau.nen,
        color: mau.chu,
        fontSize: Math.round(co * 0.42),
      }}
      aria-hidden
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- ảnh là blob trong IndexedDB, next/image không xử lý được
        <img src={url} alt="" className="h-full w-full object-cover" />
      ) : (
        chuDau
      )}
    </span>
  );
}

function mauTuTen(s: string): { nen: string; chu: string } {
  let hash = 0;
  for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) | 0;
  const h = Math.abs(hash) % 360;
  return { nen: `hsl(${h} 45% 42%)`, chu: `hsl(${h} 45% 96%)` };
}
