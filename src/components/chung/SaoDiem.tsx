"use client";

/**
 * Dãy năm sao.
 *
 * Không có `onChon` thì chỉ để đọc; có thì thành năm nút bấm chọn điểm, bấm lại
 * đúng sao đang chọn để bỏ chấm.
 */
export function SaoDiem({
  diem,
  co = 18,
  onChon,
  nhan = "Chấm điểm",
}: {
  /** 0..5; 0 hoặc bỏ trống là chưa chấm. */
  diem?: number;
  co?: number;
  onChon?: (diem: number) => void;
  nhan?: string;
}) {
  const hienTai = Math.round(diem ?? 0);

  if (!onChon) {
    return (
      <span
        className="inline-flex items-center gap-0.5"
        style={{ fontSize: co, lineHeight: 1 }}
        aria-label={`${hienTai} trên 5 sao`}
      >
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            aria-hidden
            style={{ color: i <= hienTai ? "var(--nhan)" : "var(--vien)" }}
          >
            ★
          </span>
        ))}
      </span>
    );
  }

  return (
    <span role="group" aria-label={nhan} className="inline-flex items-center">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          // Bấm lại chính sao đang chọn nghĩa là bỏ chấm; nếu không người dùng
          // lỡ tay chấm một sao sẽ không có cách nào gỡ ra.
          onClick={() => onChon(hienTai === i ? 0 : i)}
          aria-pressed={i <= hienTai}
          aria-label={`${i} sao`}
          className="flex min-h-[44px] min-w-[36px] items-center justify-center"
          style={{
            fontSize: co,
            lineHeight: 1,
            color: i <= hienTai ? "var(--nhan)" : "var(--vien)",
          }}
        >
          ★
        </button>
      ))}
    </span>
  );
}
