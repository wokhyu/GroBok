import Link from "next/link";

/**
 * Chỗ giữ sẵn cho các màn hình đang xây dở.
 *
 * Thà nói thẳng là chưa làm còn hơn để tab dẫn tới trang 404 — người dùng thử
 * app sẽ tưởng hỏng chứ không tưởng chưa xong.
 */
export function SapCo({
  tieuDe,
  moTa,
  lienKet,
}: {
  tieuDe: string;
  moTa: string;
  lienKet?: { href: string; nhan: string }[];
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-bold tracking-tight">{tieuDe}</h1>
      <p className="mb-6" style={{ color: "var(--chu-mo)" }}>
        {moTa}
      </p>

      {lienKet && lienKet.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {lienKet.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="inline-block rounded-xl border px-4 py-2 text-sm font-medium"
                style={{ borderColor: "var(--vien)", background: "var(--nen-noi)" }}
              >
                {l.nhan}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
