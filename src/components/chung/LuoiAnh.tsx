"use client";

import { useEffect, useState } from "react";
import { soCotLuoi } from "@/lib/anh";
import type { Anh } from "@/lib/db";
import { kho } from "@/lib/repo";

/**
 * Lưới ảnh của một bài đăng.
 *
 * Nhận `anhIds` chứ không nhận sẵn Blob: bảng tin dựng hàng chục thẻ, để mỗi
 * thẻ tự nạp ảnh của mình thì trang hiện chữ trước, ảnh về sau, không phải chờ
 * trọn bộ ảnh mới thấy gì.
 */
export function LuoiAnh({
  anhIds,
  onMoAnh,
  tranVien = false,
}: {
  anhIds: string[];
  /** Có thì mỗi ô thành nút mở ảnh lớn. */
  onMoAnh?: (id: string) => void;
  /** Trên bảng tin ảnh chạy sát hai mép màn hình, không bo góc. */
  tranVien?: boolean;
}) {
  const anh = useNhieuAnh(anhIds);

  if (anhIds.length === 0) return null;

  const cot = soCotLuoi(anhIds.length);
  const motAnh = anhIds.length === 1;

  return (
    <ul
      className={`mt-3 grid gap-1 overflow-hidden ${
        tranVien ? "-mx-4" : "rounded-xl"
      }`}
      style={{ gridTemplateColumns: `repeat(${cot}, minmax(0, 1fr))` }}
    >
      {anhIds.map((id) => {
        const url = anh.get(id);
        return (
          <li
            key={id}
            className={motAnh ? "aspect-[4/3]" : "aspect-square"}
            style={{ background: "var(--nen-phu)" }}
          >
            {url ? (
              onMoAnh ? (
                <button
                  type="button"
                  onClick={() => onMoAnh(id)}
                  className="block h-full w-full"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- ảnh là blob trong IndexedDB */}
                  <img
                    src={url}
                    alt=""
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </button>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- ảnh là blob trong IndexedDB
                <img
                  src={url}
                  alt=""
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              )
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Nạp nhiều ảnh và trả về object URL theo id.
 *
 * Thu hồi URL khi danh sách đổi hoặc component rời màn hình; quên bước này thì
 * cuộn bảng tin một lúc là bộ nhớ phình lên vì blob không ai giải phóng.
 */
export function useNhieuAnh(ids: string[]): Map<string, string> {
  const [url, setUrl] = useState<Map<string, string>>(new Map());
  const khoa = ids.join(",");

  useEffect(() => {
    let con = true;
    const daTao: string[] = [];

    void (async () => {
      const danhSach = khoa ? khoa.split(",") : [];
      if (danhSach.length === 0) {
        setUrl(new Map());
        return;
      }
      const bang: Map<string, Anh> = await kho.layNhieuAnh(danhSach);
      if (!con) return;
      const moi = new Map<string, string>();
      for (const [id, a] of bang) {
        const u = URL.createObjectURL(a.blob);
        daTao.push(u);
        moi.set(id, u);
      }
      setUrl(moi);
    })();

    return () => {
      con = false;
      for (const u of daTao) URL.revokeObjectURL(u);
    };
  }, [khoa]);

  return url;
}
