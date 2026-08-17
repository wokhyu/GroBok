"use client";

import type { Book as EpubBook, Contents, Rendition } from "epubjs";
import { useEffect, useImperativeHandle, useRef, useState } from "react";
import type { Book, Settings } from "@/lib/db";
import {
  DU_PHONG_SANS,
  DU_PHONG_SERIF,
  gomCssFontFace,
  layFamily,
} from "@/lib/fontIframe";
import { BANG_MAU } from "@/lib/theme";

import type { DieuKhienDoc, DoanHienThi } from "./types";

interface Props {
  sach: Book;
  caiDat: Settings;
  locatorBanDau?: string;
  onTienDo: (locator: string, percent: number) => void;
  onHoatDong: () => void;
  onNhanTieuDe?: (tieuDe: string) => void;
  ref?: React.Ref<DieuKhienDoc>;
}

const LOP_TO_SANG = "grobok-dang-doc";

export function TrinhDocEpub({
  sach,
  caiDat,
  locatorBanDau,
  onTienDo,
  onHoatDong,
  onNhanTieuDe,
  ref,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const renditionRef = useRef<Rendition | null>(null);
  const bookRef = useRef<EpubBook | null>(null);
  const elDangToSang = useRef<HTMLElement | null>(null);
  const [dangNap, setDangNap] = useState(true);
  const [loi, setLoi] = useState<string | null>(null);

  // Giữ callback trong ref để effect khởi tạo không phải chạy lại mỗi lần
  // component render — dựng lại rendition là dựng lại cả iframe.
  const cbRef = useRef({ onTienDo, onHoatDong, onNhanTieuDe });
  cbRef.current = { onTienDo, onHoatDong, onNhanTieuDe };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let huy = false;
    let book: EpubBook | null = null;
    let rendition: Rendition | null = null;

    (async () => {
      try {
        const ePub = (await import("epubjs")).default;
        if (huy) return;

        const buf = await sach.file.arrayBuffer();
        if (huy) return;

        book = ePub(buf);
        bookRef.current = book;

        rendition = book.renderTo(host, {
          width: "100%",
          height: "100%",
          flow: "paginated",
          spread: "none",
          // Nội dung sách là file người dùng tự đưa vào, không có lý do gì để
          // cho phép script bên trong chạy.
          allowScriptedContent: false,
        });
        renditionRef.current = rendition;

        // Tiêm @font-face của trang cha vào iframe, nếu không chữ trong sách sẽ
        // rơi về font mặc định thay vì font đã chọn.
        rendition.hooks.content.register((contents: Contents) => {
          const css = gomCssFontFace();
          if (css) contents.addStylesheetCss(css, "grobok-fonts");
          contents.addStylesheetCss(
            `.${LOP_TO_SANG}{background:rgba(224,163,92,.28);border-radius:3px;}`,
            "grobok-highlight",
          );
        });

        rendition.on("relocated", (loc: Location & { start: { cfi: string } }) => {
          cbRef.current.onHoatDong();
          const cfi = loc?.start?.cfi;
          if (!cfi) return;
          let percent = 0;
          try {
            percent = book?.locations?.length()
              ? book.locations.percentageFromCfi(cfi)
              : 0;
          } catch {
            percent = 0;
          }
          cbRef.current.onTienDo(cfi, percent);
        });

        // Phím mũi tên bấm khi con trỏ đang ở trong iframe không nổi lên trang
        // cha, nên phải bắt riêng ở đây.
        rendition.on("keyup", (e: KeyboardEvent) => xuLyPhim(e, rendition));

        await rendition.display(locatorBanDau || undefined);
        if (huy) return;

        setDangNap(false);

        const meta = await book.loaded.metadata;
        if (!huy && meta?.title) cbRef.current.onNhanTieuDe?.(meta.title);

        // Sinh bảng vị trí để tính phần trăm. Việc này quét toàn bộ sách nên mất
        // vài giây với sách dày — chạy nền, đọc được ngay không cần chờ.
        await book.locations.generate(1200);
        if (huy) return;

        const hienTai = rendition.currentLocation() as unknown as {
          start?: { cfi?: string };
        };
        const cfi = hienTai?.start?.cfi;
        if (cfi) {
          cbRef.current.onTienDo(cfi, book.locations.percentageFromCfi(cfi));
        }
      } catch (e) {
        if (huy) return;
        setDangNap(false);
        setLoi(
          e instanceof Error && e.message
            ? `Không mở được sách: ${e.message}`
            : "Không mở được sách. File có thể bị hỏng.",
        );
      }
    })();

    return () => {
      huy = true;
      // StrictMode ở môi trường dev chạy effect hai lần; không dọn sạch thì hai
      // rendition cùng vẽ vào một chỗ và nội dung bị nhân đôi.
      try {
        rendition?.destroy();
        book?.destroy();
      } catch {
        // Sách chưa mở xong thì destroy có thể ném lỗi, không sao.
      }
      renditionRef.current = null;
      bookRef.current = null;
    };
  }, [sach.file, locatorBanDau]);

  // Áp typography mỗi khi cài đặt đổi.
  useEffect(() => {
    const rendition = renditionRef.current;
    if (!rendition || dangNap) return;

    const family =
      caiDat.fontFamily === "serif"
        ? layFamily("--font-literata", DU_PHONG_SERIF)
        : layFamily("--font-be-vietnam", DU_PHONG_SANS);

    const mau = BANG_MAU[caiDat.theme];

    // Dùng !important vì gần như EPUB nào cũng kèm CSS riêng đặt sẵn font và
    // giãn dòng, không ghi đè thì cài đặt của người dùng vô tác dụng.
    rendition.themes.default({
      "html, body": {
        background: `${mau.nen} !important`,
        color: `${mau.chu} !important`,
      },
      body: {
        "font-family": `${family} !important`,
        "line-height": `${caiDat.lineHeight} !important`,
        "padding-inline": "0 !important",
      },
      "p, li, blockquote, dd, dt, td, div, span": {
        "font-family": `${family} !important`,
        "line-height": `${caiDat.lineHeight} !important`,
        color: `${mau.chu} !important`,
      },
      "h1, h2, h3, h4, h5, h6": {
        "font-family": `${family} !important`,
        color: `${mau.chu} !important`,
        "line-height": "1.35 !important",
      },
      a: { color: `${mau.nhan} !important` },
      img: { "max-width": "100% !important", height: "auto !important" },
    });
    rendition.themes.fontSize(`${caiDat.fontSize}px`);
  }, [caiDat, dangNap]);

  useImperativeHandle(
    ref,
    (): DieuKhienDoc => ({
      trangTruoc: () => void renditionRef.current?.prev(),
      trangSau: () => void renditionRef.current?.next(),
      layDoanHienThi: () => docDoanTrongKhungNhin(renditionRef.current),
      toSang: (el) => {
        elDangToSang.current?.classList.remove(LOP_TO_SANG);
        elDangToSang.current = el;
        if (el) {
          el.classList.add(LOP_TO_SANG);
        }
      },
    }),
    [],
  );

  return (
    <div className="relative h-full w-full">
      <div ref={hostRef} className="h-full w-full" />

      {/* Vùng bấm hai bên để lật trang, không che chữ ở giữa. */}
      <button
        type="button"
        aria-label="Trang trước"
        onClick={() => renditionRef.current?.prev()}
        className="absolute inset-y-0 left-0 w-[12%] cursor-w-resize opacity-0"
      />
      <button
        type="button"
        aria-label="Trang sau"
        onClick={() => renditionRef.current?.next()}
        className="absolute inset-y-0 right-0 w-[12%] cursor-e-resize opacity-0"
      />

      {dangNap && (
        <p
          className="absolute inset-0 flex items-center justify-center text-sm"
          style={{ color: "var(--chu-mo)" }}
        >
          Đang mở sách…
        </p>
      )}

      {loi && (
        <p className="absolute inset-0 flex items-center justify-center px-8 text-center text-sm" style={{ color: "#b91c1c" }}>
          {loi}
        </p>
      )}
    </div>
  );
}

function xuLyPhim(e: KeyboardEvent, rendition: Rendition | null) {
  if (!rendition) return;
  if (e.key === "ArrowLeft" || e.key === "PageUp") void rendition.prev();
  if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ")
    void rendition.next();
}

const THE_VAN_BAN = "p, h1, h2, h3, h4, h5, h6, li, blockquote, dd, dt, td, pre";

/**
 * Lấy các đoạn văn đang thực sự nằm trong khung nhìn.
 *
 * epub.js dàn trang bằng CSS multi-column: toàn bộ chương nằm trong iframe, các
 * trang khác bị đẩy ra ngoài theo chiều ngang. Nhờ vậy chỉ cần so hình chữ nhật
 * của từng phần tử với kích thước cửa sổ iframe là biết đoạn nào đang hiển thị.
 */
function docDoanTrongKhungNhin(rendition: Rendition | null): DoanHienThi[] {
  if (!rendition) return [];

  const ds = rendition.getContents() as unknown as Contents[] | Contents;
  const danhSachContents = Array.isArray(ds) ? ds : [ds];

  const ket: DoanHienThi[] = [];

  for (const contents of danhSachContents) {
    const doc = contents?.document;
    const win = contents?.window;
    if (!doc || !win) continue;

    const rong = win.innerWidth;
    const cao = win.innerHeight;

    const ungVien = Array.from(
      doc.body.querySelectorAll<HTMLElement>(THE_VAN_BAN),
    ).filter((el) => {
      const t = (el.textContent ?? "").trim();
      if (t.length < 2) return false;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return false;
      return r.right > 1 && r.left < rong - 1 && r.bottom > 1 && r.top < cao - 1;
    });

    // Bỏ phần tử bao ngoài (ví dụ <li> chứa <p>) để khỏi đọc lặp cùng một đoạn.
    for (const el of ungVien) {
      if (ungVien.some((khac) => khac !== el && el.contains(khac))) continue;
      ket.push({ text: (el.textContent ?? "").replace(/\s+/g, " ").trim(), el });
    }
  }

  return ket;
}
