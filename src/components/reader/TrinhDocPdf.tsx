"use client";

import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { Book } from "@/lib/db";
import { coLopVanBan, layChuTrongTrang, moTaiLieuPdf } from "@/lib/pdf";
import type { DieuKhienDoc, DoanHienThi } from "./types";

interface Props {
  sach: Book;
  locatorBanDau?: string;
  onTienDo: (locator: string, percent: number) => void;
  onHoatDong: () => void;
  /** Báo cho trang cha biết có đọc to được không (PDF quét thì không). */
  onCoVanBan?: (co: boolean) => void;
  ref?: React.Ref<DieuKhienDoc>;
}

export function TrinhDocPdf({
  sach,
  locatorBanDau,
  onTienDo,
  onHoatDong,
  onCoVanBan,
  ref,
}: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const docRef = useRef<PDFDocumentProxy | null>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);

  const [soTrang, setSoTrang] = useState(0);
  const [trang, setTrang] = useState(() => Number(locatorBanDau) || 1);
  const [dangNap, setDangNap] = useState(true);
  const [loi, setLoi] = useState<string | null>(null);

  const cbRef = useRef({ onTienDo, onHoatDong, onCoVanBan });
  cbRef.current = { onTienDo, onHoatDong, onCoVanBan };

  useEffect(() => {
    let huy = false;

    (async () => {
      try {
        const doc = await moTaiLieuPdf(sach.file);
        if (huy) {
          void doc.loadingTask.destroy();
          return;
        }
        docRef.current = doc;
        setSoTrang(doc.numPages);
        setDangNap(false);

        const co = await coLopVanBan(doc);
        if (!huy) cbRef.current.onCoVanBan?.(co);
      } catch {
        if (!huy) {
          setDangNap(false);
          setLoi("Không mở được file PDF này. File có thể bị hỏng hoặc đặt mật khẩu.");
        }
      }
    })();

    return () => {
      huy = true;
      renderTaskRef.current?.cancel();
      void docRef.current?.loadingTask?.destroy();
      docRef.current = null;
    };
  }, [sach.file]);

  const ve = useCallback(async () => {
    const doc = docRef.current;
    const canvas = canvasRef.current;
    const box = boxRef.current;
    if (!doc || !canvas || !box) return;

    // Huỷ lượt vẽ trước: pdf.js không cho hai lượt render cùng chạy trên một canvas.
    renderTaskRef.current?.cancel();

    const p = await doc.getPage(Math.min(Math.max(trang, 1), doc.numPages));
    const goc = p.getViewport({ scale: 1 });

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rongKhaDung = box.clientWidth - 32;
    const caoKhaDung = box.clientHeight - 32;
    // Vừa khít cả chiều ngang lẫn chiều dọc để không phải cuộn khi lật từng trang.
    const scale = Math.min(rongKhaDung / goc.width, caoKhaDung / goc.height);

    const viewport = p.getViewport({ scale: scale * dpr });
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    canvas.style.width = `${Math.ceil(viewport.width / dpr)}px`;
    canvas.style.height = `${Math.ceil(viewport.height / dpr)}px`;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const task = p.render({ canvas, canvasContext: ctx, viewport });
    renderTaskRef.current = task;

    try {
      await task.promise;
    } catch {
      // Bị huỷ vì đổi trang hoặc đổi kích thước, không phải lỗi.
    }
  }, [trang]);

  useEffect(() => {
    if (dangNap) return;
    void ve();

    const box = boxRef.current;
    if (!box) return;
    const ro = new ResizeObserver(() => void ve());
    ro.observe(box);
    return () => ro.disconnect();
  }, [ve, dangNap]);

  useEffect(() => {
    if (!soTrang) return;
    cbRef.current.onHoatDong();
    cbRef.current.onTienDo(String(trang), trang / soTrang);
  }, [trang, soTrang]);

  const doiTrang = useCallback(
    (delta: number) => {
      setTrang((t) => Math.min(Math.max(t + delta, 1), soTrang || 1));
    },
    [soTrang],
  );

  useEffect(() => {
    const khiPhim = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "PageUp") doiTrang(-1);
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ")
        doiTrang(1);
    };
    window.addEventListener("keyup", khiPhim);
    return () => window.removeEventListener("keyup", khiPhim);
  }, [doiTrang]);

  useImperativeHandle(
    ref,
    (): DieuKhienDoc => ({
      trangTruoc: () => doiTrang(-1),
      trangSau: () => doiTrang(1),
      layDoanHienThi: async (): Promise<DoanHienThi[]> => {
        const doc = docRef.current;
        if (!doc) return [];
        const chu = await layChuTrongTrang(doc, trang);
        return chu ? [{ text: chu, el: null }] : [];
      },
      // PDF vẽ ra canvas nên không có phần tử nào để tô sáng.
      toSang: () => {},
    }),
    [doiTrang, trang],
  );

  return (
    <div ref={boxRef} className="relative flex h-full w-full items-center justify-center">
      <canvas ref={canvasRef} className="shadow-sm" />

      <button
        type="button"
        aria-label="Trang trước"
        onClick={() => doiTrang(-1)}
        className="absolute inset-y-0 left-0 w-[12%] cursor-w-resize opacity-0"
      />
      <button
        type="button"
        aria-label="Trang sau"
        onClick={() => doiTrang(1)}
        className="absolute inset-y-0 right-0 w-[12%] cursor-e-resize opacity-0"
      />

      {dangNap && (
        <p className="text-sm" style={{ color: "var(--chu-mo)" }}>
          Đang mở sách…
        </p>
      )}

      {loi && (
        <p className="px-8 text-center text-sm" style={{ color: "#b91c1c" }}>
          {loi}
        </p>
      )}

      {!dangNap && !loi && (
        <span
          className="absolute bottom-2 text-xs tabular-nums"
          style={{ color: "var(--chu-mo)" }}
        >
          {trang} / {soTrang}
        </span>
      )}
    </div>
  );
}
