"use client";

import { useEffect, useRef, useState } from "react";
import {
  CANH_TOI_DA,
  conNhanThem,
  kichThuocMoi,
  kiemTraTepAnh,
  SO_ANH_TOI_DA,
} from "@/lib/anh";
import type { Anh } from "@/lib/db";

/** Ảnh đã nén xong, chờ người dùng bấm đăng mới ghi vào kho. */
export interface AnhDaChon {
  id: string;
  blob: Blob;
  rong: number;
  cao: number;
  url: string;
}

/**
 * Chọn và nén ảnh trước khi đính vào bài đăng.
 *
 * Nén ngay tại máy bằng canvas: ảnh điện thoại 4–8MB xuống còn vài trăm KB, vừa
 * đỡ chật IndexedDB, vừa là kích thước sẽ tải lên khi có backend.
 */
export function ChonAnh({
  daChon,
  onDoi,
}: {
  daChon: AnhDaChon[];
  onDoi: (ds: AnhDaChon[]) => void;
}) {
  const oFile = useRef<HTMLInputElement>(null);
  const [loi, setLoi] = useState<string | null>(null);
  const [dangNen, setDangNen] = useState(false);

  // Thu hồi mọi object URL khi rời màn hình. Ảnh bị gỡ giữa chừng đã revoke ở
  // hàm `go`, nên ở đây chỉ còn phần đang hiển thị.
  const giuUrl = useRef<AnhDaChon[]>(daChon);
  giuUrl.current = daChon;
  useEffect(() => {
    return () => {
      for (const a of giuUrl.current) URL.revokeObjectURL(a.url);
    };
  }, []);

  async function themTep(ds: FileList) {
    setLoi(null);
    const conNhan = conNhanThem(daChon.length);
    if (conNhan === 0) {
      setLoi(`Mỗi bài tối đa ${SO_ANH_TOI_DA} ảnh.`);
      return;
    }

    setDangNen(true);
    const them: AnhDaChon[] = [];

    for (const tep of Array.from(ds).slice(0, conNhan)) {
      const sai = kiemTraTepAnh(tep.type, tep.size);
      if (sai) {
        setLoi(sai);
        continue;
      }
      try {
        them.push(await nenAnh(tep));
      } catch {
        setLoi("Không đọc được một ảnh, thử ảnh khác xem sao.");
      }
    }

    setDangNen(false);
    if (them.length > 0) onDoi([...daChon, ...them]);
    if (Array.from(ds).length > conNhan) {
      setLoi(`Mỗi bài tối đa ${SO_ANH_TOI_DA} ảnh, phần dư đã bỏ qua.`);
    }
  }

  function go(id: string) {
    const a = daChon.find((x) => x.id === id);
    if (a) URL.revokeObjectURL(a.url);
    onDoi(daChon.filter((x) => x.id !== id));
  }

  return (
    <div>
      <input
        ref={oFile}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) void themTep(e.target.files);
          // Xoá giá trị để chọn lại đúng tệp vừa gỡ vẫn kích hoạt onChange.
          e.target.value = "";
        }}
      />

      {daChon.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-2">
          {daChon.map((a) => (
            <li key={a.id} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- ảnh là blob tại máy */}
              <img
                src={a.url}
                alt=""
                className="h-20 w-20 rounded-lg object-cover"
              />
              <button
                type="button"
                onClick={() => go(a.id)}
                aria-label="Gỡ ảnh này"
                className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold"
                style={{ background: "var(--chu)", color: "var(--nen)" }}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={() => oFile.current?.click()}
        disabled={dangNen}
        className="min-h-[44px] rounded-xl border px-4 text-sm font-medium"
        style={{ borderColor: "var(--vien)", background: "var(--nen-noi)" }}
      >
        {dangNen ? "Đang xử lý ảnh…" : `🖼 Thêm ảnh (${daChon.length}/${SO_ANH_TOI_DA})`}
      </button>

      {loi && (
        <p className="mt-2 text-sm" style={{ color: "var(--nhan)" }}>
          {loi}
        </p>
      )}
    </div>
  );
}

/** Ghi các ảnh đã chọn vào kho, trả về danh sách id để gắn vào bài đăng. */
export async function luuAnhDaChon(
  ds: AnhDaChon[],
  themAnh: (a: Anh) => Promise<void>,
  bayGio: number,
): Promise<string[]> {
  for (const a of ds) {
    await themAnh({
      id: a.id,
      blob: a.blob,
      rong: a.rong,
      cao: a.cao,
      taoLuc: bayGio,
    });
  }
  return ds.map((a) => a.id);
}

/** Vẽ lại ảnh qua canvas ở kích thước nhỏ hơn rồi xuất WebP. */
async function nenAnh(tep: File): Promise<AnhDaChon> {
  const bitmap = await createImageBitmap(tep);
  const { rong, cao } = kichThuocMoi(bitmap.width, bitmap.height, CANH_TOI_DA);

  const canvas = document.createElement("canvas");
  canvas.width = rong;
  canvas.height = cao;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Không dựng được canvas");
  }
  ctx.drawImage(bitmap, 0, 0, rong, cao);
  bitmap.close();

  const blob = await new Promise<Blob | null>((giaiQuyet) =>
    // 0.8: dưới mức này ảnh chụp trang sách bắt đầu rỗ ở phần chữ nhỏ.
    canvas.toBlob(giaiQuyet, "image/webp", 0.8),
  );
  if (!blob) throw new Error("Không nén được ảnh");

  return {
    id: `anh-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    blob,
    rong,
    cao,
    url: URL.createObjectURL(blob),
  };
}
