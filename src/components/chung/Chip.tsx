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
}: {
  nhan: string;
  chon?: boolean;
  onClick?: () => void;
}) {
  const kieu = {
    background: chon ? "var(--nhan)" : "var(--nhan-mo)",
    color: chon ? "#fff" : "var(--chu)",
  };
  const lop = "rounded-full px-3 py-1.5 text-sm whitespace-nowrap";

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
