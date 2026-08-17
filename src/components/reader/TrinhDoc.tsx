"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BangTypography } from "@/components/reader/BangTypography";
import { ThanhTts } from "@/components/reader/ThanhTts";
import { TrinhDocEpub } from "@/components/reader/TrinhDocEpub";
import { TrinhDocPdf } from "@/components/reader/TrinhDocPdf";
import type { DieuKhienDoc } from "@/components/reader/types";
import { useDocTo } from "@/hooks/useDocTo";
import { useReadingSession } from "@/hooks/useReadingSession";
import { useSettings } from "@/hooks/useSettings";
import type { Book } from "@/lib/db";
import { kho } from "@/lib/repo";

/** Chờ ngần này rồi mới ghi tiến độ, tránh đập vào IndexedDB mỗi lần lật trang. */
const HOAN_GHI_MS = 800;

export function TrinhDoc({ bookId }: { bookId: string }) {
  const [sach, setSach] = useState<Book | null>(null);
  const [khongTimThay, setKhongTimThay] = useState(false);
  const [locatorBanDau, setLocatorBanDau] = useState<string | undefined>();
  const [daNapTienDo, setDaNapTienDo] = useState(false);
  const [phanTram, setPhanTram] = useState(0);
  const [moBangChu, setMoBangChu] = useState(false);
  const [hienTts, setHienTts] = useState(false);
  const [coVanBan, setCoVanBan] = useState(true);

  const dieuKhien = useRef<DieuKhienDoc | null>(null);
  const henGhi = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { caiDat, capNhat, daNap: daNapCaiDat } = useSettings();
  const { danhDauHoatDong } = useReadingSession(sach ? bookId : null);

  const tts = useDocTo({
    dieuKhien,
    tocDo: caiDat.ttsRate,
    voiceUri: caiDat.ttsVoiceUri,
  });

  useEffect(() => {
    let huy = false;
    Promise.all([kho.laySach(bookId), kho.layTienDo(bookId)]).then(
      ([s, td]) => {
        if (huy) return;
        if (!s) {
          setKhongTimThay(true);
          return;
        }
        setSach(s);
        setLocatorBanDau(td?.locator);
        setPhanTram(td?.percent ?? 0);
        setDaNapTienDo(true);
        void kho.danhDauVuaMo(bookId);
      },
    );
    return () => {
      huy = true;
    };
  }, [bookId]);

  const luuTienDo = useCallback(
    (locator: string, percent: number) => {
      setPhanTram(percent);
      if (henGhi.current) clearTimeout(henGhi.current);
      henGhi.current = setTimeout(() => {
        void kho.luuTienDo({
          bookId,
          locator,
          percent,
          updatedAt: Date.now(),
        });
      }, HOAN_GHI_MS);
    },
    [bookId],
  );

  useEffect(() => {
    return () => {
      if (henGhi.current) clearTimeout(henGhi.current);
    };
  }, []);

  // Phím mũi tên khi tiêu điểm đang ở trang cha (không ở trong iframe của EPUB).
  useEffect(() => {
    const khiPhim = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement)
        return;
      if (e.key === "ArrowLeft") dieuKhien.current?.trangTruoc();
      if (e.key === "ArrowRight") dieuKhien.current?.trangSau();
    };
    window.addEventListener("keyup", khiPhim);
    return () => window.removeEventListener("keyup", khiPhim);
  }, []);

  if (khongTimThay) {
    return (
      <div className="flex h-dvh flex-col items-center justify-center gap-3">
        <p>Không tìm thấy cuốn sách này trong thư viện.</p>
        <Link
          href="/thu-vien"
          className="underline"
          style={{ color: "var(--nhan)" }}
        >
          Về thư viện
        </Link>
      </div>
    );
  }

  if (!sach || !daNapTienDo || !daNapCaiDat) {
    return (
      <div className="flex h-dvh items-center justify-center">
        <p style={{ color: "var(--chu-mo)" }}>Đang mở sách…</p>
      </div>
    );
  }

  return (
    <div className="flex h-dvh flex-col" style={{ background: "var(--nen)" }}>
      <header
        className="relative flex shrink-0 items-center gap-3 border-b px-4 py-2"
        style={{ borderColor: "var(--vien)" }}
      >
        <Link
          href="/thu-vien"
          className="rounded-lg px-2 py-1 text-sm"
          style={{ color: "var(--chu-mo)" }}
          onClick={() => tts.dung()}
        >
          ← Thư viện
        </Link>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{sach.title}</p>
        </div>

        <span
          className="hidden text-xs tabular-nums sm:inline"
          style={{ color: "var(--chu-mo)" }}
        >
          {Math.round(phanTram * 100)}%
        </span>

        {coVanBan && (
          <button
            type="button"
            onClick={() => {
              setHienTts((v) => !v);
              if (hienTts) tts.dung();
            }}
            className="rounded-lg px-3 py-1.5 text-sm"
            style={{
              background: hienTts ? "var(--nen-phu)" : "transparent",
              color: hienTts ? "var(--chu)" : "var(--chu-mo)",
            }}
          >
            Nghe
          </button>
        )}

        <button
          type="button"
          onClick={() => setMoBangChu((v) => !v)}
          className="rounded-lg px-3 py-1.5 text-sm"
          style={{
            background: moBangChu ? "var(--nen-phu)" : "transparent",
            color: moBangChu ? "var(--chu)" : "var(--chu-mo)",
          }}
          aria-expanded={moBangChu}
        >
          Aa
        </button>

        {moBangChu && (
          <BangTypography
            caiDat={caiDat}
            capNhat={capNhat}
            onDong={() => setMoBangChu(false)}
          />
        )}
      </header>

      <div
        className="h-1 shrink-0"
        style={{ background: "var(--nen-phu)" }}
        aria-hidden
      >
        <div
          className="h-full transition-[width]"
          style={{ width: `${phanTram * 100}%`, background: "var(--nhan)" }}
        />
      </div>

      <div className="min-h-0 flex-1">
        {sach.format === "epub" ? (
          <TrinhDocEpub
            ref={dieuKhien}
            sach={sach}
            caiDat={caiDat}
            locatorBanDau={locatorBanDau}
            onTienDo={luuTienDo}
            onHoatDong={danhDauHoatDong}
          />
        ) : (
          <TrinhDocPdf
            ref={dieuKhien}
            sach={sach}
            locatorBanDau={locatorBanDau}
            onTienDo={luuTienDo}
            onHoatDong={danhDauHoatDong}
            onCoVanBan={(co) => {
              setCoVanBan(co);
              if (!co) setHienTts(false);
            }}
          />
        )}
      </div>

      {hienTts && (
        <ThanhTts
          trangThai={tts.trangThai}
          cauHienTai={tts.cauHienTai}
          giong={tts.giong}
          giongDangChon={caiDat.ttsVoiceUri}
          toc_do={caiDat.ttsRate}
          coGiongViet={tts.coGiongViet}
          onPhat={tts.phat}
          onTamDung={tts.tamDung}
          onTiepTuc={tts.tiepTuc}
          onDung={tts.dung}
          onDoiGiong={(uri) => capNhat({ ttsVoiceUri: uri })}
          onDoiTocDo={(v) => capNhat({ ttsRate: v })}
        />
      )}

      {!coVanBan && sach.format === "pdf" && (
        <p
          className="shrink-0 border-t px-4 py-2 text-xs"
          style={{ borderColor: "var(--vien)", color: "var(--chu-mo)" }}
        >
          File PDF này là bản quét từ giấy, không có lớp văn bản nên không đọc to
          được.
        </p>
      )}
    </div>
  );
}
