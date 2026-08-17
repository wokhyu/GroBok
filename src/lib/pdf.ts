import type { PDFDocumentProxy } from "pdfjs-dist";
import type { MetadataSach } from "@/lib/epub";
import { bocTenFile } from "@/lib/epub";

/**
 * Nạp pdf.js ở phía trình duyệt và trỏ worker vào file đã copy sang `public/`.
 *
 * pdf.js chỉ phát hành bản ESM và tự tìm worker theo đường dẫn tương đối của
 * chính nó, thứ không sống sót qua bước bundle của Next. Chỉ định thẳng URL là
 * cách chắc ăn nhất.
 */
export async function napPdfjs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  return pdfjs;
}

export async function moTaiLieuPdf(file: Blob): Promise<PDFDocumentProxy> {
  const pdfjs = await napPdfjs();
  const buf = await file.arrayBuffer();
  return pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
}

/** Đọc tiêu đề, tác giả và dựng ảnh bìa bằng cách render trang đầu tiên. */
export async function docMetadataPdf(
  file: Blob,
  tenFile: string,
): Promise<MetadataSach> {
  const duPhong: MetadataSach = { title: bocTenFile(tenFile), author: "" };

  let doc: PDFDocumentProxy | null = null;
  try {
    doc = await moTaiLieuPdf(file);

    const info = (await doc.getMetadata()).info as {
      Title?: string;
      Author?: string;
    };

    return {
      title: (info?.Title ?? "").trim() || duPhong.title,
      author: (info?.Author ?? "").trim(),
      cover: await renderTrangLamBia(doc),
    };
  } catch {
    return duPhong;
  } finally {
    // Đóng cả worker: PDFDocumentProxy không tự giải phóng, phải huỷ loadingTask.
    void doc?.loadingTask?.destroy();
  }
}

/** Render trang 1 ra canvas rồi lấy PNG làm ảnh bìa. */
async function renderTrangLamBia(
  doc: PDFDocumentProxy,
  rongToiDa = 400,
): Promise<Blob | undefined> {
  try {
    const trang = await doc.getPage(1);
    const goc = trang.getViewport({ scale: 1 });
    const viewport = trang.getViewport({
      scale: Math.min(rongToiDa / goc.width, 2),
    });

    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    await trang.render({ canvas, canvasContext: ctx, viewport }).promise;

    return await new Promise<Blob | undefined>((resolve) =>
      canvas.toBlob((b) => resolve(b ?? undefined), "image/png"),
    );
  } catch {
    return undefined;
  }
}

/**
 * Lấy toàn bộ chữ của một trang, dùng cho TTS.
 *
 * Trả về chuỗi rỗng nếu trang không có lớp văn bản — nghĩa là PDF quét từ bản
 * giấy, không đọc to được.
 */
export async function layChuTrongTrang(
  doc: PDFDocumentProxy,
  soTrang: number,
): Promise<string> {
  const trang = await doc.getPage(soTrang);
  const noiDung = await trang.getTextContent();

  return noiDung.items
    .map((i) => ("str" in i ? i.str : ""))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Kiểm tra tài liệu có lớp văn bản hay là bản quét thuần ảnh. */
export async function coLopVanBan(doc: PDFDocumentProxy): Promise<boolean> {
  const soTrangThu = Math.min(3, doc.numPages);
  for (let i = 1; i <= soTrangThu; i++) {
    if ((await layChuTrongTrang(doc, i)).length > 50) return true;
  }
  return false;
}
