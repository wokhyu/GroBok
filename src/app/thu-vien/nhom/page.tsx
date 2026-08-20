"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BiaSach } from "@/components/chung/BiaSach";
import {
  moTaDungLuong,
  phanNhomTepChiaSe,
  tongDungLuong,
} from "@/lib/chiaSe";
import { TOI, type Book, type NguoiDung } from "@/lib/db";
import { HAN_MUC_MOI_NGUOI, tiLeHanMuc } from "@/lib/khoFile";
import { KHO_TREN_MANG, kho, khoFile } from "@/lib/repo";

export default function TrangKhoSachNhom() {
  const [dsSach, setDsSach] = useState<Book[]>([]);
  const [nguoi, setNguoi] = useState<NguoiDung[]>([]);
  const [dangNap, setDangNap] = useState(true);
  const [daDung, setDaDung] = useState(0);

  useEffect(() => {
    let huy = false;
    Promise.all([
      kho.layDanhSachSach(),
      kho.layTatCaNguoiDung(),
      khoFile.daDung(TOI),
    ]).then(([sach, nd, dung]) => {
      if (huy) return;
      setDsSach(sach);
      setNguoi(nd);
      setDaDung(dung);
      setDangNap(false);
    });
    return () => {
      huy = true;
    };
  }, []);

  const nhom = useMemo(() => phanNhomTepChiaSe(dsSach, TOI), [dsSach]);
  const tenTheoId = useMemo(
    () => new Map(nguoi.map((n) => [n.id, n.ten])),
    [nguoi],
  );

  async function ngungChiaSe(sach: Book) {
    await kho.datChiaSeSach(sach.id, false);
    setDaDung(await khoFile.daDung(TOI));
    setDsSach((truoc) =>
      truoc.map((s) =>
        s.id === sach.id
          ? { ...s, chiaSeNhom: false, nguoiTaiLenId: undefined }
          : s,
      ),
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/thu-vien"
        className="inline-flex min-h-11 items-center text-sm"
        style={{ color: "var(--chu-mo)" }}
      >
        ‹ Thư viện
      </Link>
      <h1 className="mt-2 text-2xl font-bold tracking-tight">Kho sách nhóm</h1>

      <div
        className="mt-4 rounded-xl border p-4 text-sm"
        style={{ borderColor: "var(--vien)", color: "var(--chu-mo)" }}
      >
        {KHO_TREN_MANG ? (
          <p>
            Bật chia sẻ là <strong>file được tải lên kho nhóm</strong> (Cloudflare
            R2, bucket riêng, chỉ ra ngoài qua đường dẫn ký hạn ngắn). Tắt chia sẻ
            thì file bị xoá khỏi kho. Danh sách thành viên khác chưa hiện vì phần
            đồng bộ metadata còn đang dựng.
          </p>
        ) : (
          <p>
            Danh sách này hiện <strong>chỉ nằm trong máy này</strong>. Bật chia sẻ
            mới là đánh dấu, file chưa gửi đi đâu cả; đồng bộ thật sẽ có khi dựng
            xong backend.
          </p>
        )}
        <p className="mt-2">
          Khi đó, chỉ chia sẻ những cuốn bạn có quyền phát tán: sách tự viết,
          sách miễn phí, sách hết hạn bản quyền hoặc sách được tác giả cho phép.
          File mua bản quyền cá nhân thì giữ riêng cho mình.
        </p>
      </div>

      {dangNap ? (
        <p className="mt-6" style={{ color: "var(--chu-mo)" }}>
          Đang mở kho sách…
        </p>
      ) : (
        <>
          <section className="mt-8">
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <h2 className="text-lg font-semibold">Bạn đang chia sẻ</h2>
              <span className="text-xs" style={{ color: "var(--chu-mo)" }}>
                {nhom.cuaToi.length} file ·{" "}
                {moTaDungLuong(tongDungLuong(nhom.cuaToi))}
              </span>
            </div>

            <ThanhHanMuc daDung={daDung} />

            {nhom.cuaToi.length === 0 ? (
              <p className="text-sm" style={{ color: "var(--chu-mo)" }}>
                Chưa bật chia sẻ cuốn nào. Vào{" "}
                <Link href="/thu-vien" style={{ color: "var(--nhan)" }}>
                  Thư viện
                </Link>{" "}
                rồi bấm “Chia sẻ với nhóm” dưới cuốn sách.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {nhom.cuaToi.map((s) => (
                  <DongSach
                    key={s.id}
                    sach={s}
                    phu={`${s.format.toUpperCase()} · ${moTaDungLuong(s.file.size)}`}
                    hanhDong={
                      <button
                        type="button"
                        onClick={() => void ngungChiaSe(s)}
                        className="min-h-11 shrink-0 rounded-lg px-3 text-sm font-medium"
                        style={{
                          background: "var(--nen-phu)",
                          color: "var(--chu-mo)",
                        }}
                      >
                        Ngừng chia sẻ
                      </button>
                    }
                  />
                ))}
              </ul>
            )}
          </section>

          <section className="mt-8">
            <h2 className="mb-3 text-lg font-semibold">Người khác chia sẻ</h2>

            {nhom.cuaNguoiKhac.length === 0 ? (
              <p className="text-sm" style={{ color: "var(--chu-mo)" }}>
                Chưa có file nào. Máy này mới chỉ giữ sách của bạn — file của
                thành viên khác sẽ hiện ở đây sau khi bật đồng bộ.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {nhom.cuaNguoiKhac.map((s) => (
                  <DongSach
                    key={s.id}
                    sach={s}
                    phu={`${tenTheoId.get(s.nguoiTaiLenId ?? "") ?? "Thành viên"} · ${moTaDungLuong(s.file.size)}`}
                    hanhDong={
                      <Link
                        href={`/doc/${s.id}`}
                        className="flex min-h-11 shrink-0 items-center rounded-lg px-3 text-sm font-medium"
                        style={{ background: "var(--nen-phu)", color: "var(--chu)" }}
                      >
                        Đọc
                      </Link>
                    }
                  />
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}

/**
 * Chỗ mỗi người được chiếm trong kho chung.
 *
 * Hiện kho vẫn nằm trong máy nên hạn mức chưa tốn tiền ai cả, nhưng để sẵn con
 * số ngay từ bây giờ thì lúc chuyển kho lên mạng không ai bị bất ngờ.
 */
function ThanhHanMuc({ daDung }: { daDung: number }) {
  const tiLe = tiLeHanMuc(daDung);
  return (
    <div className="mb-4">
      <div
        className="h-1.5 w-full overflow-hidden rounded-full"
        style={{ background: "var(--nen-phu)" }}
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${Math.max(tiLe * 100, daDung > 0 ? 2 : 0)}%`,
            background: "var(--nhan)",
          }}
        />
      </div>
      <p className="mt-1.5 text-xs" style={{ color: "var(--chu-mo)" }}>
        Đã dùng {moTaDungLuong(daDung)} trên {moTaDungLuong(HAN_MUC_MOI_NGUOI)}
      </p>
    </div>
  );
}

function DongSach({
  sach,
  phu,
  hanhDong,
}: {
  sach: Book;
  phu: string;
  hanhDong: React.ReactNode;
}) {
  return (
    <li
      className="flex items-center gap-3 rounded-xl border p-3"
      style={{ borderColor: "var(--vien)" }}
    >
      <Link href={`/doc/${sach.id}`} className="shrink-0">
        <div
          className="h-16 w-11 overflow-hidden rounded"
          style={{ background: "var(--nen-phu)" }}
        >
          <BiaSach
            title={sach.title}
            author={sach.author}
            cover={sach.cover}
          />
        </div>
      </Link>

      <div className="min-w-0 flex-1">
        <Link href={`/doc/${sach.id}`} className="line-clamp-2 text-sm font-medium">
          {sach.title}
        </Link>
        <p className="line-clamp-1 text-xs" style={{ color: "var(--chu-mo)" }}>
          {phu}
        </p>
      </div>

      {hanhDong}
    </li>
  );
}
