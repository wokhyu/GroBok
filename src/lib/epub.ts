import JSZip from "jszip";

export interface MetadataSach {
  title: string;
  author: string;
  cover?: Blob;
}

/**
 * Đọc tiêu đề, tác giả và ảnh bìa từ file EPUB.
 *
 * Đi theo đúng đường chuẩn của EPUB: META-INF/container.xml trỏ tới file OPF,
 * file OPF chứa metadata và manifest liệt kê mọi tài nguyên trong sách.
 * Bất kỳ bước nào hỏng thì lùi về tên file làm tiêu đề, không để văng lỗi —
 * EPUB ngoài đời rất hay sai chuẩn.
 */
export async function docMetadataEpub(
  file: File | Blob,
  tenFile: string,
): Promise<MetadataSach> {
  const duPhong: MetadataSach = { title: bocTenFile(tenFile), author: "" };

  try {
    const zip = await JSZip.loadAsync(file);

    const containerXml = await zip.file("META-INF/container.xml")?.async("text");
    if (!containerXml) return duPhong;

    const container = phanTichXml(containerXml);
    const opfPath = container
      ?.querySelector("rootfile")
      ?.getAttribute("full-path");
    if (!opfPath) return duPhong;

    const opfXml = await zip.file(opfPath)?.async("text");
    if (!opfXml) return duPhong;

    const opf = phanTichXml(opfXml);
    if (!opf) return duPhong;

    const title =
      layNoiDung(opf, "title") || duPhong.title;
    const author = layNoiDung(opf, "creator");

    const cover = await docAnhBia(zip, opf, opfPath);

    return { title, author, cover };
  } catch {
    return duPhong;
  }
}

/** Tìm ảnh bìa theo cả hai quy ước: EPUB 3 (properties) và EPUB 2 (meta name="cover"). */
async function docAnhBia(
  zip: JSZip,
  opf: Document,
  opfPath: string,
): Promise<Blob | undefined> {
  const items = Array.from(opf.querySelectorAll("manifest > item"));

  // EPUB 3: item được đánh dấu properties="cover-image".
  let item = items.find((i) =>
    (i.getAttribute("properties") ?? "").split(/\s+/).includes("cover-image"),
  );

  // EPUB 2: thẻ <meta name="cover" content="id-cua-anh">.
  if (!item) {
    const coverId = Array.from(opf.querySelectorAll("metadata > meta")).find(
      (m) => m.getAttribute("name") === "cover",
    )?.getAttribute("content");
    if (coverId) item = items.find((i) => i.getAttribute("id") === coverId);
  }

  // Phương án cuối: ảnh đầu tiên có id hoặc tên file chứa chữ "cover".
  if (!item) {
    item = items.find(
      (i) =>
        (i.getAttribute("media-type") ?? "").startsWith("image/") &&
        /cover/i.test(
          (i.getAttribute("id") ?? "") + (i.getAttribute("href") ?? ""),
        ),
    );
  }

  const href = item?.getAttribute("href");
  if (!href) return undefined;

  const duongDan = giaiQuyetDuongDan(opfPath, href);
  const entry = zip.file(duongDan) ?? zip.file(decodeURIComponent(duongDan));
  if (!entry) return undefined;

  const buf = await entry.async("arraybuffer");
  const mime = item?.getAttribute("media-type") ?? "image/jpeg";
  return new Blob([buf], { type: mime });
}

/** Ghép href tương đối trong OPF với thư mục chứa chính file OPF. */
function giaiQuyetDuongDan(opfPath: string, href: string): string {
  const thuMuc = opfPath.includes("/")
    ? opfPath.slice(0, opfPath.lastIndexOf("/") + 1)
    : "";
  const ghep = thuMuc + href;

  // Rút gọn "a/b/../c" thành "a/c".
  const phan: string[] = [];
  for (const p of ghep.split("/")) {
    if (p === "." || p === "") continue;
    if (p === "..") phan.pop();
    else phan.push(p);
  }
  return phan.join("/");
}

/**
 * Lấy nội dung một thẻ Dublin Core (dc:title, dc:creator...).
 * Tên thẻ có thể có hoặc không có tiền tố namespace tuỳ file, nên duyệt tay
 * thay vì dựa vào querySelector với dấu hai chấm.
 */
function layNoiDung(doc: Document, ten: string): string {
  const metadata = doc.querySelector("metadata") ?? doc.documentElement;
  for (const el of Array.from(metadata.getElementsByTagName("*"))) {
    const local = el.tagName.includes(":")
      ? el.tagName.slice(el.tagName.indexOf(":") + 1)
      : el.tagName;
    if (local.toLowerCase() === ten) return (el.textContent ?? "").trim();
  }
  return "";
}

function phanTichXml(xml: string): Document | null {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  return doc.querySelector("parsererror") ? null : doc;
}

/** Bỏ phần mở rộng và thay gạch dưới bằng khoảng trắng để làm tiêu đề dự phòng. */
export function bocTenFile(tenFile: string): string {
  return tenFile.replace(/\.(epub|pdf)$/i, "").replace(/[_]+/g, " ").trim();
}
