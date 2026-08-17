"use client";

import { useEffect, useState } from "react";

/**
 * Tạo object URL cho một Blob và thu hồi khi không dùng nữa.
 *
 * Quên revoke thì blob nằm lại trong bộ nhớ đến khi đóng tab — với thư viện vài
 * chục ảnh bìa là thấy rõ ngay.
 */
export function useBlobUrl(blob: Blob | undefined | null): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!blob) {
      setUrl(null);
      return;
    }
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);

  return url;
}
