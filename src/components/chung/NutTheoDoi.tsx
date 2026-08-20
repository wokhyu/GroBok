"use client";

/**
 * Nút theo dõi dùng chung cho thẻ bài đăng, danh sách gợi ý và trang hồ sơ.
 *
 * Đang theo dõi thì đổi sang nền chìm chứ không đổi chữ thành "Bỏ theo dõi":
 * nhãn "Đang theo dõi" nói đúng trạng thái hiện tại, người dùng bấm lại là huỷ.
 */
export function NutTheoDoi({
  theoDoi,
  onClick,
  co = "vua",
}: {
  theoDoi: boolean;
  onClick: () => void;
  co?: "nho" | "vua";
}) {
  const nho = co === "nho";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={theoDoi}
      className={`shrink-0 rounded-xl font-semibold ${
        nho ? "min-h-9 px-3 text-[13px]" : "min-h-11 px-4 text-sm"
      }`}
      style={
        theoDoi
          ? { background: "var(--nen-phu)", color: "var(--chu-mo)" }
          : { background: "var(--nhan)", color: "var(--chu-nhat)" }
      }
    >
      {theoDoi ? "Đang theo dõi" : "Theo dõi"}
    </button>
  );
}
