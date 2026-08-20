"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/chung/Avatar";
import { BiaSach } from "@/components/chung/BiaSach";
import { Chip } from "@/components/chung/Chip";
import { DaiNgan } from "@/components/chung/DaiNgan";
import { OTimKiem } from "@/components/chung/OTimKiem";
import { LUOI_SACH, TheSach } from "@/components/chung/TheSach";
import { TieuDeMuc } from "@/components/chung/TieuDeMuc";
import { KHUNG_TRANG } from "@/components/khung/khungTrang";
import { TAM_TRANG, THE_LOAI } from "@/data/theLoai";
import { useSettings } from "@/hooks/useSettings";
import type { Book, NguoiDung, SachDanhMuc } from "@/lib/db";
import { bangXepHang, goiYSach } from "@/lib/goiY";
import { chuyenSac } from "@/lib/mauNen";
import { kho } from "@/lib/repo";
import { taiNhieuSach, type SachHienThi } from "@/lib/sachRef";
import { napDuLieuMau } from "@/lib/seed";
import { ngayDiaPhuong } from "@/lib/stats";
import { gomTheoTacGia, timTatCa } from "@/lib/timKiem";

/** Thể loại rút gọn cho `timTatCa`, khỏi kéo theo biểu tượng và mô tả. */
const THE_LOAI_GON = THE_LOAI.map((t) => ({ ma: t.ma, nhan: t.nhan }));

export default function TrangKhamPha() {
  // Kính lúp trên header dẫn tới `/kham-pha?tim=1`; đọc query bắt buộc phải nằm
  // trong ranh giới Suspense, nếu không Next không dựng trước được trang.
  return (
    <Suspense
      fallback={
        <div className={`${KHUNG_TRANG} py-8`}>
          <p style={{ color: "var(--chu-mo)" }}>Đang mở…</p>
        </div>
      }
    >
      <NoiDung />
    </Suspense>
  );
}

function NoiDung() {
  const thamSo = useSearchParams();
  const { caiDat } = useSettings();
  const [danhMuc, setDanhMuc] = useState<SachDanhMuc[]>([]);
  const [nguoi, setNguoi] = useState<NguoiDung[]>([]);
  const [daDoc, setDaDoc] = useState<string[]>([]);
  const [sachNhom, setSachNhom] = useState<Book[]>([]);
  const [biaKe, setBiaKe] = useState<Map<string, SachHienThi>>(new Map());
  const [tuKhoa, setTuKhoa] = useState("");
  const [theLoai, setTheLoai] = useState<string | null>(null);

  useEffect(() => {
    let huy = false;
    // Lần đầu mở app, dữ liệu mẫu đang được nạp song song với lần render này.
    // Không chờ nạp xong thì danh mục đọc ra rỗng và trang đứng im ở đó.
    napDuLieuMau()
      .then(() =>
        Promise.all([
          kho.layDanhMuc(),
          kho.layMucGiaSach(),
          kho.layTatCaNguoiDung(),
          kho.layDanhSachSach(),
        ]),
      )
      .then(async ([ds, muc, nd, sach]) => {
        if (huy) return;
        setDanhMuc(ds);
        setNguoi(nd);
        setSachNhom(sach.filter((s) => s.chiaSeNhom));
        setDaDoc(
          muc
            .filter((m) => m.trangThai === "da-doc")
            .map((m) => m.id.replace(/^dm:/, "")),
        );

        // Thẻ giá sách xếp ba bìa chồng lên nhau, nên chỉ cần ba cuốn đầu của
        // mỗi người — tải cả giá sách của tám người thì thừa.
        const refs = nd.flatMap((n) => (n.daDoc ?? []).slice(0, 3));
        const bia = await taiNhieuSach(refs);
        if (!huy) setBiaKe(bia);
      });
    return () => {
      huy = true;
    };
  }, []);

  const chu = tuKhoa.trim();

  // Toàn bộ danh mục đã nằm sẵn trong bộ nhớ nên tìm ngay tại chỗ, không phải
  // hỏi lại IndexedDB sau mỗi phím gõ.
  const ketQua = useMemo(
    () => timTatCa(chu, { sach: danhMuc, nguoi, theLoai: THE_LOAI_GON }),
    [chu, danhMuc, nguoi],
  );

  const sachTimDuoc = useMemo(
    () =>
      theLoai
        ? ketQua.sach.filter((s) => s.theLoai.includes(theLoai))
        : ketQua.sach,
    [ketQua.sach, theLoai],
  );

  /** Chỉ chọn thể loại, chưa gõ chữ nào: lọc thẳng danh mục. */
  const locTheoTheLoai = useMemo(
    () => (theLoai ? danhMuc.filter((s) => s.theLoai.includes(theLoai)) : []),
    [danhMuc, theLoai],
  );

  const tacGia = useMemo(() => gomTheoTacGia(danhMuc).slice(0, 12), [danhMuc]);

  const keSach = useMemo(
    () =>
      nguoi
        .filter((n) => !n.laToi && (n.daDoc?.length ?? 0) > 0)
        .sort((a, b) => (b.daDoc?.length ?? 0) - (a.daDoc?.length ?? 0))
        .slice(0, 8),
    [nguoi],
  );

  const goiY = useMemo(
    () =>
      goiYSach(
        danhMuc,
        { soThich: caiDat.interests, daDoc, ngay: ngayDiaPhuong() },
        10,
      ),
    [danhMuc, caiDat.interests, daDoc],
  );

  const xepHang = useMemo(() => bangXepHang(danhMuc, 10), [danhMuc]);

  const nhanTheLoai = THE_LOAI.find((t) => t.ma === theLoai)?.nhan;

  return (
    <div className={KHUNG_TRANG}>
      <div className="py-3">
        <OTimKiem
          giaTri={tuKhoa}
          onDoi={setTuKhoa}
          goiY="Tìm sách, tác giả, thể loại hay thành viên"
          tuDongFocus={thamSo.get("tim") === "1"}
        />
      </div>

      <div className="-mx-4 overflow-x-auto px-4 pb-3">
        <div className="flex gap-2">
          {THE_LOAI.map((t) => (
            <Chip
              key={t.ma}
              nhan={`${t.bieuTuong} ${t.nhan}`}
              chon={theLoai === t.ma}
              onClick={() => setTheLoai(theLoai === t.ma ? null : t.ma)}
            />
          ))}
        </div>
      </div>

      {chu ? (
        <div className="flex flex-col gap-8 py-4">
          {ketQua.tong === 0 && (
            <p style={{ color: "var(--chu-mo)" }}>
              Không có gì khớp với “{chu}”. Thử gõ tên tác giả hoặc bớt chữ đi.
            </p>
          )}

          {sachTimDuoc.length > 0 && (
            <section>
              <TieuDeMuc
                tieuDe={`Sách (${sachTimDuoc.length})${
                  nhanTheLoai ? ` trong ${nhanTheLoai}` : ""
                }`}
              />
              <LuoiDanhMuc sach={sachTimDuoc} />
            </section>
          )}

          {ketQua.tacGia.length > 0 && (
            <section>
              <TieuDeMuc tieuDe={`Tác giả (${ketQua.tacGia.length})`} />
              <ul className="flex flex-col gap-2">
                {ketQua.tacGia.map((t) => (
                  <li key={t.tenNorm}>
                    <Link
                      href={`/kham-pha/tac-gia/${encodeURIComponent(t.tenNorm)}`}
                      className="flex min-h-[48px] items-center justify-between rounded-xl px-3"
                      style={{ background: "var(--nen-phu)" }}
                    >
                      <span className="font-semibold">{t.ten}</span>
                      <span
                        className="text-[13px]"
                        style={{ color: "var(--chu-mo)" }}
                      >
                        {t.soCuon} cuốn
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {ketQua.theLoai.length > 0 && (
            <section>
              <TieuDeMuc tieuDe="Thể loại" />
              <div className="flex flex-wrap gap-2">
                {ketQua.theLoai.map((t) => (
                  <Chip
                    key={t.ma}
                    nhan={t.nhan}
                    chon={theLoai === t.ma}
                    onClick={() => setTheLoai(theLoai === t.ma ? null : t.ma)}
                  />
                ))}
              </div>
            </section>
          )}

          {ketQua.nguoi.length > 0 && (
            <section>
              <TieuDeMuc tieuDe={`Thành viên (${ketQua.nguoi.length})`} />
              <ul className="flex flex-col gap-2">
                {ketQua.nguoi.map((n) => (
                  <li key={n.id}>
                    <Link
                      href={`/nguoi-dung/${n.id}`}
                      className="flex min-h-[56px] items-center gap-3 rounded-xl px-3 py-2"
                      style={{ background: "var(--nen-phu)" }}
                    >
                      <Avatar ten={n.ten} co={40} />
                      <span>
                        <span className="font-semibold">{n.ten}</span>
                        <span
                          className="block text-[13px]"
                          style={{ color: "var(--chu-mo)" }}
                        >
                          {n.daDoc?.length ?? 0} cuốn đã đọc
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      ) : theLoai ? (
        <section className="py-4">
          <TieuDeMuc
            tieuDe={`${locTheoTheLoai.length} cuốn trong ${nhanTheLoai}`}
          />
          {locTheoTheLoai.length === 0 ? (
            <p style={{ color: "var(--chu-mo)" }}>
              Danh mục chưa có cuốn nào ở thể loại này.
            </p>
          ) : (
            <LuoiDanhMuc sach={locTheoTheLoai} />
          )}
        </section>
      ) : (
        <>
          <DaiNgan />

          <section className="py-4">
            <TieuDeMuc
              tieuDe="Lúc này đọc gì?"
              moTa="Chọn một tâm trạng, GroBok tìm sách hợp lúc này."
            />
            <ul className="grid grid-cols-2 gap-3">
              {TAM_TRANG.map((t) => (
                <li key={t.ma}>
                  <Link
                    href={`/kham-pha/tam-trang?m=${t.ma}`}
                    className="block overflow-hidden rounded-2xl"
                    style={{ background: "var(--nen-phu)" }}
                  >
                    {/* Không mượn ảnh của ai: mỗi thẻ tự sinh một dải màu từ
                        chính tên tâm trạng, biểu tượng đặt giữa. */}
                    <span
                      className="flex aspect-[4/3] items-center justify-center text-4xl"
                      style={{ background: chuyenSac(t.nhan) }}
                      aria-hidden
                    >
                      {t.bieuTuong}
                    </span>
                    <span className="block px-3 py-2.5 text-[14px] leading-snug font-semibold">
                      {t.nhan}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <DaiNgan />

          <section className="py-4">
            <TieuDeMuc
              tieuDe="🔥 Sách đang được đọc nhiều"
              moTa="Xếp theo lượt đánh giá trong danh mục dựng sẵn."
            />
            <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
              {xepHang.map((s) => (
                <li key={s.id} className="snap-start">
                  <TheSach
                    href={`/sach/${s.id}`}
                    title={s.title}
                    author={s.author}
                    phu={`${s.author} · ${(s.diemTb ?? 0).toFixed(1)}★`}
                    rong={148}
                  />
                </li>
              ))}
            </ul>
          </section>

          <DaiNgan />

          <section className="py-4">
            <TieuDeMuc
              tieuDe="Gợi ý cho bạn"
              phai={
                <Link
                  href="/cai-dat"
                  className="inline-flex min-h-11 shrink-0 items-center text-[13px]"
                  style={{ color: "var(--chu-mo)" }}
                >
                  {caiDat.interests.length
                    ? "Đổi sở thích"
                    : "Chọn thể loại quan tâm"}
                </Link>
              }
            />
            <LuoiDanhMuc sach={goiY} />
          </section>

          {sachNhom.length > 0 && (
            <>
              <DaiNgan />
              <section className="py-4">
                <TieuDeMuc
                  tieuDe="Sách mượn được trong nhóm"
                  moTa="File do thành viên trong nhóm tự đánh dấu chia sẻ."
                  hrefTatCa="/thu-vien/nhom"
                />
                <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
                  {sachNhom.slice(0, 12).map((s) => (
                    <li key={s.id} className="snap-start">
                      <TheSach
                        href="/thu-vien/nhom"
                        title={s.title}
                        author={s.author}
                        cover={s.cover}
                        rong={124}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}

          {keSach.length > 0 && (
            <>
              <DaiNgan />
              <section className="py-4">
                <TieuDeMuc
                  tieuDe="Giá sách nổi bật"
                  moTa="Thành viên mẫu và những cuốn họ đã đọc."
                />
                <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
                  {keSach.map((n) => (
                    <li key={n.id} className="w-[188px] shrink-0 snap-start">
                      <Link
                        href={`/nguoi-dung/${n.id}`}
                        className="block rounded-2xl p-3"
                        style={{ background: "var(--nen-phu)" }}
                      >
                        {/* Ba bìa xếp lệch nhau cho ra dáng một cái kệ; ô nào
                            thiếu sách thì hàng ngắn lại chứ không chừa chỗ trống. */}
                        <span className="flex h-[104px] items-end gap-1.5">
                          {(n.daDoc ?? []).slice(0, 3).map((ref, i) => {
                            const s = biaKe.get(ref);
                            if (!s) return null;
                            return (
                              <span
                                key={ref}
                                className="block w-[52px] overflow-hidden rounded-lg"
                                style={{
                                  height: 104 - i * 8,
                                  boxShadow: "0 2px 8px rgba(15,23,42,.12)",
                                }}
                              >
                                <BiaSach
                                  title={s.title}
                                  author={s.author}
                                  cover={s.cover}
                                />
                              </span>
                            );
                          })}
                        </span>

                        <span className="mt-3 flex items-center gap-2">
                          <Avatar ten={n.ten} co={28} />
                          <span className="min-w-0">
                            <span className="block truncate text-[14px] font-semibold">
                              {n.ten}
                            </span>
                            <span
                              className="block text-[12px]"
                              style={{ color: "var(--chu-mo)" }}
                            >
                              {n.daDoc?.length ?? 0} cuốn đã đọc
                            </span>
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}

          {tacGia.length > 0 && (
            <>
              <DaiNgan />
              <section className="py-4">
                <TieuDeMuc
                  tieuDe="Theo tác giả"
                  moTa="Người có nhiều cuốn nhất trong danh mục xếp trước."
                />
                <div className="flex flex-wrap gap-2">
                  {tacGia.map((t) => (
                    <Link
                      key={t.tenNorm}
                      href={`/kham-pha/tac-gia/${encodeURIComponent(t.tenNorm)}`}
                      className="inline-flex min-h-11 items-center"
                    >
                      <Chip nhan={`${t.ten} (${t.soCuon})`} />
                    </Link>
                  ))}
                </div>
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}

function LuoiDanhMuc({ sach }: { sach: SachDanhMuc[] }) {
  return (
    <ul className={LUOI_SACH}>
      {sach.map((s) => (
        <li key={s.id}>
          <TheSach
            href={`/sach/${s.id}`}
            title={s.title}
            author={s.author}
            phu={`${s.author} · ${(s.diemTb ?? 0).toFixed(1)}★`}
          />
        </li>
      ))}
    </ul>
  );
}
