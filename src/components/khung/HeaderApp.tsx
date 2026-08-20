"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { KHUNG_TRANG } from "./khungTrang";
import { useSoThongBaoChuaDoc } from "@/hooks/useThongBao";

/**
 * Thanh trên cùng, dính khi cuộn.
 *
 * Bên trái là chữ ký ứng dụng hoặc tên màn hình, bên phải là kính lúp và
 * chuông. Cả hai đều bấm được: kính lúp mở trang khám phá với ô tìm đã focus,
 * chuông mở trang thông báo và hiện chấm khi còn dòng chưa đọc.
 */
export function HeaderApp({
  tieuDe,
  wordmark = false,
  quayLai,
  giua = false,
  hanhDong,
  macDinh = true,
}: {
  tieuDe?: string;
  /** Hiện chữ ký "GroBok" thay cho tên màn hình. */
  wordmark?: boolean;
  /** Có thì hiện mũi tên quay lại dẫn về đường dẫn này. */
  quayLai?: string;
  /** Đặt tên màn hình vào giữa, dùng cho màn có nút quay lại. */
  giua?: boolean;
  /** Nút riêng của màn hình, đứng trước kính lúp và chuông. */
  hanhDong?: ReactNode;
  /** Tắt để bỏ kính lúp và chuông ở những màn không cần. */
  macDinh?: boolean;
}) {
  const chuaDoc = useSoThongBaoChuaDoc();

  return (
    <header
      className="sticky top-0 z-30 backdrop-blur"
      style={{ background: "color-mix(in srgb, var(--nen) 92%, transparent)" }}
    >
      <div className={`${KHUNG_TRANG} flex h-14 items-center gap-1`}>
        {quayLai && (
          <Link
            href={quayLai}
            aria-label="Quay lại"
            className="-ml-2 flex h-11 w-11 items-center justify-center"
          >
            <IconQuayLai />
          </Link>
        )}

        {wordmark ? (
          <Link href="/" className="text-xl font-bold tracking-tight">
            Gro<span style={{ color: "var(--nhan)" }}>Bok</span>
          </Link>
        ) : (
          <h1
            className={`truncate text-[19px] font-bold ${giua ? "flex-1 text-center" : ""}`}
          >
            {tieuDe}
          </h1>
        )}

        <div className="ml-auto flex items-center">
          {hanhDong}

          {macDinh && (
            <>
              <Link
                href="/kham-pha?tim=1"
                aria-label="Tìm kiếm"
                className="flex h-11 w-11 items-center justify-center"
              >
                <IconTim />
              </Link>

              <Link
                href="/thong-bao"
                aria-label={
                  chuaDoc > 0
                    ? `Thông báo, ${chuaDoc} dòng chưa đọc`
                    : "Thông báo"
                }
                className="relative -mr-2 flex h-11 w-11 items-center justify-center"
              >
                <IconChuong />
                {chuaDoc > 0 && (
                  <span
                    className="absolute top-2 right-2 h-2 w-2 rounded-full"
                    style={{ background: "#f04452" }}
                  />
                )}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function IconTim() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      aria-hidden
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.6-3.6" />
    </svg>
  );
}

function IconChuong() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M6 9.5a6 6 0 1 1 12 0c0 3.2.8 5 1.6 6H4.4C5.2 14.5 6 12.7 6 9.5" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </svg>
  );
}

function IconQuayLai() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="m14.5 5-7 7 7 7" />
    </svg>
  );
}
