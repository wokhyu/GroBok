"use client";

/**
 * Nhãn tròn dùng cho thể loại, tâm trạng và bộ lọc.
 *
 * Có `onClick` thì thành nút bấm được, không có thì chỉ là nhãn tĩnh — trang chi
 * tiết sách và trang khám phá dùng chung một hình dạng để nhìn không lệch nhau.
 */
export function Chip({
  nhan,
  chon,
  onClick,
  co = "vua",
}: {
  nhan: string;
  chon?: boolean;
  onClick?: () => void;
  /** "nho" là nhãn phụ (sở thích, hashtag), "vua" là chip bấm được. */
  co?: "nho" | "vua";
}) {
  const kieu = {
    background: chon ? "var(--nhan)" : "var(--nen-phu)",
    color: chon ? "var(--chu-nhat)" : "var(--chu)",
  };
  const lop = `rounded-full whitespace-nowrap ${
    co === "nho" ? "px-2.5 py-1 text-[13px]" : "px-3.5 py-1.5 text-sm"
  }`;

  if (!onClick) {
    return (
      <span className={lop} style={kieu}>
        {nhan}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={chon}
      // min-h-11: chip tĩnh chỉ là nhãn nên để nhỏ, còn chip bấm được phải đủ
      // 44px cho ngón tay trên màn hình điện thoại.
      className={`${lop} inline-flex min-h-11 items-center font-medium transition-colors`}
      style={kieu}
    >
      {nhan}
    </button>
  );
}
