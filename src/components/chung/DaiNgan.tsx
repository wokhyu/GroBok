"use client";

/**
 * Dải xám dày ngăn hai khối nội dung.
 *
 * Bố cục mới không viền thẻ nữa: các khối nằm thẳng trên nền trắng và tách nhau
 * bằng dải này, nên nó phải tràn ra hết bề ngang màn hình — `-mx-4` bù lại đúng
 * phần đệm ngang của khung trang.
 */
export function DaiNgan({ day = 8 }: { day?: number }) {
  return (
    <div
      className="-mx-4"
      style={{ height: day, background: "var(--dai)" }}
      aria-hidden
    />
  );
}
