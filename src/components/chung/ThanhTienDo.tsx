"use client";

/** Thanh tiến độ ngang kèm một dòng chú thích số. */
export function ThanhTienDo({
  tiLe,
  nhan,
  xong = false,
  day = 8,
}: {
  /** 0..1; bên gọi đã chặn trên nên ở đây không cần kẹp lại. */
  tiLe: number;
  /** Bỏ trống thì chỉ vẽ thanh, không có dòng chú thích. */
  nhan?: string;
  xong?: boolean;
  /** Độ dày thanh, tính bằng pixel. */
  day?: number;
}) {
  return (
    <div>
      <div
        className="overflow-hidden rounded-full"
        style={{ height: day, background: "var(--nen-phu)" }}
      >
        <div
          className="h-full rounded-full"
          style={{ width: `${tiLe * 100}%`, background: "var(--nhan)" }}
        />
      </div>
      {nhan && (
        <p className="mt-1 text-xs" style={{ color: "var(--chu-mo)" }}>
          {nhan}
          {xong ? " · đã đạt mục tiêu" : ""}
        </p>
      )}
    </div>
  );
}
