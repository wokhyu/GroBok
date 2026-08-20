"use client";

import { useCallback, useEffect, useState } from "react";
import { kho } from "@/lib/repo";

const SU_KIEN = "grobok:thong-bao";

/**
 * Báo cho mọi nơi đang hiện số chưa đọc biết dữ liệu vừa đổi.
 *
 * Chuông nằm trên header, còn chỗ đánh dấu đã đọc nằm trong trang thông báo —
 * hai cây component khác nhau, nên phải đi qua sự kiện của `window` chứ không
 * truyền state xuống được.
 */
export function baoThongBaoDoi(): void {
  window.dispatchEvent(new Event(SU_KIEN));
}

/** Số thông báo chưa đọc, tự cập nhật khi có ai gọi `baoThongBaoDoi`. */
export function useSoThongBaoChuaDoc(): number {
  const [so, setSo] = useState(0);

  const doc = useCallback(() => {
    void kho.demThongBaoChuaDoc().then(setSo);
  }, []);

  useEffect(() => {
    doc();
    window.addEventListener(SU_KIEN, doc);
    return () => window.removeEventListener(SU_KIEN, doc);
  }, [doc]);

  return so;
}
