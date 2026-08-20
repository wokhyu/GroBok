"use client";

import { useCallback, useRef, useState } from "react";
import type { Book } from "@/lib/db";
import { LoiNhapSach, nhapSach } from "@/lib/nhapSach";
import { KHO_TREN_MANG } from "@/lib/repo";

interface Props {
  onXong: (sachMoi: Book[]) => void;
}

/** Vùng kéo thả để thêm sách EPUB/PDF vào thư viện. */
export function KhungTaiLen({ onXong }: Props) {
  const [dangKeo, setDangKeo] = useState(false);
  const [dangXuLy, setDangXuLy] = useState(false);
  const [loi, setLoi] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  // Kéo qua các phần tử con cũng bắn dragleave, nên phải đếm thay vì bật/tắt cờ.
  const demKeo = useRef(0);

  const xuLyFiles = useCallback(
    async (files: FileList | File[]) => {
      const ds = Array.from(files);
      if (!ds.length) return;

      setDangXuLy(true);
      setLoi([]);

      const thanhCong: Book[] = [];
      const thatBai: string[] = [];

      // Nhập lần lượt chứ không song song: mỗi file PDF phải render một trang
      // để lấy bìa, chạy cùng lúc nhiều file dễ làm treo tab.
      for (const f of ds) {
        try {
          thanhCong.push(await nhapSach(f));
        } catch (e) {
          thatBai.push(
            e instanceof LoiNhapSach
              ? e.message
              : `Không đọc được "${f.name}".`,
          );
        }
      }

      setDangXuLy(false);
      setLoi(thatBai);
      if (thanhCong.length) onXong(thanhCong);
    },
    [onXong],
  );

  return (
    <div>
      <div
        onDragEnter={(e) => {
          e.preventDefault();
          demKeo.current++;
          setDangKeo(true);
        }}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={() => {
          demKeo.current--;
          if (demKeo.current <= 0) setDangKeo(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          demKeo.current = 0;
          setDangKeo(false);
          void xuLyFiles(e.dataTransfer.files);
        }}
        className="rounded-2xl border-2 border-dashed p-8 text-center transition-colors"
        style={{
          borderColor: dangKeo ? "var(--nhan)" : "var(--vien)",
          background: dangKeo ? "var(--nen-phu)" : "transparent",
        }}
      >
        <p className="mb-1 font-medium">
          {dangXuLy ? "Đang thêm sách…" : "Kéo thả file EPUB hoặc PDF vào đây"}
        </p>
        <p className="mb-4 text-sm" style={{ color: "var(--chu-mo)" }}>
          {KHO_TREN_MANG
            ? "Sách vào thẳng máy bạn; chỉ cuốn nào bạn bật chia sẻ mới được tải lên kho nhóm."
            : "Sách chỉ nằm trên máy bạn, không tải lên đâu cả."}
        </p>

        <button
          type="button"
          disabled={dangXuLy}
          onClick={() => inputRef.current?.click()}
          className="min-h-11 rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50"
          style={{ background: "var(--nhan)", color: "var(--chu-nhat)" }}
        >
          Chọn file
        </button>

        <input
          ref={inputRef}
          type="file"
          accept=".epub,.pdf,application/epub+zip,application/pdf"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files) void xuLyFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {loi.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm" style={{ color: "#b91c1c" }}>
          {loi.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
