"use client";

/** Thanh tiến độ ngang kèm một dòng chú thích số. */
export function ThanhTienDo({
  tiLe,
  nhan,
  xong = false,
}: {
  /** 0..1; bên gọi đã chặn trên nên ở đây không cần kẹp lại. */
  tiLe: number;
  nhan: string;
  xong?: boolean;
}) {
  return (
    <div>
      <div
        className="h-2 overflow-hidden rounded-full"
        style={{ background: "var(--nen-phu)" }}
      >
        <div
          className="h-full rounded-full"
          style={{ width: `${tiLe * 100}%`, background: "var(--nhan)" }}
        />
      </div>
      <p className="mt-1 text-xs" style={{ color: "var(--chu-mo)" }}>
        {nhan}
        {xong ? " · đã đạt mục tiêu" : ""}
      </p>
    </div>
  );
}
