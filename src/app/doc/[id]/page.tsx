"use client";

import dynamic from "next/dynamic";
import { use } from "react";

// epub.js và pdf.js đều chạm vào `window` ngay khi nạp module, nên trình đọc
// chỉ được dựng ở phía trình duyệt.
const TrinhDoc = dynamic(
  () => import("@/components/reader/TrinhDoc").then((m) => m.TrinhDoc),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-dvh items-center justify-center">
        <p style={{ color: "var(--chu-mo)" }}>Đang mở sách…</p>
      </div>
    ),
  },
);

export default function TrangDoc({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <TrinhDoc bookId={id} />;
}
