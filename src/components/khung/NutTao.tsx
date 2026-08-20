"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/** Năm việc người dùng hay làm nhất, mở ra từ nút tròn giữa thanh tab. */
const HANH_DONG = [
  { href: "/dong-ho", nhan: "Bắt đầu đọc", bieuTuong: "⏱" },
  { href: "/viet", nhan: "Viết bài chia sẻ", bieuTuong: "✍️" },
  { href: "/viet?kieu=trich-doan", nhan: "Lưu câu trong sách", bieuTuong: "❝" },
  { href: "/gia-sach?tao=1", nhan: "Tạo giá sách", bieuTuong: "📚" },
  { href: "/viet?kieu=mot-dong", nhan: "Viết một dòng", bieuTuong: "💬" },
];

/**
 * Nút tròn tạo nội dung, kèm bảng năm hành động trượt lên từ đáy.
 *
 * Đây là nút duy nhất không phải một mục điều hướng, nên cố tình không nằm
 * trong `MUC_DIEU_HUONG`: nó mở bảng chọn chứ không đưa người dùng đi đâu.
 */
export function NutTao({ kieu }: { kieu: "tab" | "ben-trai" }) {
  const [mo, setMo] = useState(false);
  const nutRef = useRef<HTMLButtonElement>(null);

  // Đóng bằng phím Esc: bảng phủ gần hết màn hình điện thoại, không có lối
  // thoát bằng bàn phím thì người dùng máy tính bị kẹt.
  useEffect(() => {
    if (!mo) return;
    function phim(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMo(false);
        nutRef.current?.focus();
      }
    }
    window.addEventListener("keydown", phim);
    return () => window.removeEventListener("keydown", phim);
  }, [mo]);

  const nut =
    kieu === "tab" ? (
      <button
        ref={nutRef}
        type="button"
        onClick={() => setMo(true)}
        aria-expanded={mo}
        aria-label="Tạo nội dung mới"
        className="flex h-14 w-14 items-center justify-center rounded-full text-3xl leading-none"
        style={{
          background: "var(--nhan)",
          color: "var(--chu-nhat)",
          boxShadow: "0 6px 16px color-mix(in srgb, var(--nhan) 45%, transparent)",
        }}
      >
        +
      </button>
    ) : (
      <button
        ref={nutRef}
        type="button"
        onClick={() => setMo(true)}
        aria-expanded={mo}
        className="mb-2 flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold"
        style={{ background: "var(--nhan)", color: "var(--chu-nhat)" }}
      >
        <span className="text-lg leading-none">+</span> Tạo nội dung
      </button>
    );

  return (
    <>
      {nut}

      {mo && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
          style={{ background: "rgba(0,0,0,.45)" }}
          onClick={() => setMo(false)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-label="Tạo nội dung mới"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-3xl p-3 pb-[calc(env(safe-area-inset-bottom)+12px)] sm:rounded-3xl sm:pb-3"
            style={{ background: "var(--nen-noi)" }}
          >
            <div
              className="mx-auto mb-3 h-1 w-10 rounded-full sm:hidden"
              style={{ background: "var(--vien)" }}
            />
            <ul>
              {HANH_DONG.map((h) => (
                <li key={h.href}>
                  <Link
                    href={h.href}
                    onClick={() => setMo(false)}
                    className="flex min-h-[56px] items-center gap-4 rounded-2xl px-4 text-base font-medium"
                  >
                    <span className="w-6 text-center text-xl">
                      {h.bieuTuong}
                    </span>
                    {h.nhan}
                  </Link>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setMo(false)}
              className="mt-2 min-h-[48px] w-full rounded-2xl text-sm font-medium"
              style={{ background: "var(--nen-phu)" }}
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </>
  );
}
