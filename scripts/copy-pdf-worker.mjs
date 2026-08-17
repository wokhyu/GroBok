/**
 * Copy worker của pdf.js sang `public/` để trình duyệt tải được theo đường dẫn
 * cố định `/pdf.worker.min.mjs`.
 *
 * Chạy tự động trước `dev` và `build` nên bản worker luôn khớp với phiên bản
 * pdfjs-dist đang cài; vì vậy file trong `public/` không cần commit.
 */
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const goc = join(dirname(fileURLToPath(import.meta.url)), "..");
const nguon = join(goc, "node_modules", "pdfjs-dist", "build", "pdf.worker.min.mjs");
const dich = join(goc, "public", "pdf.worker.min.mjs");

if (!existsSync(nguon)) {
  console.error("Không tìm thấy worker của pdf.js. Chạy `npm install` trước.");
  process.exit(1);
}

mkdirSync(dirname(dich), { recursive: true });
copyFileSync(nguon, dich);
console.log("Đã copy worker pdf.js sang public/pdf.worker.min.mjs");
