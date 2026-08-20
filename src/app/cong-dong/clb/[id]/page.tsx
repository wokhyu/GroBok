"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Avatar } from "@/components/chung/Avatar";
import { DaiNgan } from "@/components/chung/DaiNgan";
import { useNhieuAnh } from "@/components/chung/LuoiAnh";
import { ThanhTabNgang } from "@/components/chung/ThanhTabNgang";
import { TheGhiChep } from "@/components/chung/TheGhiChep";
import { TieuDeMuc } from "@/components/chung/TieuDeMuc";
import { HeaderApp } from "@/components/khung/HeaderApp";
import { KHUNG_TRANG } from "@/components/khung/khungTrang";
import {
  TAB_CLB,
  gomAnhCuaClb,
  gomTinTheoNgay,
  nhanNgayChat,
  quyenDang,
  tabHopLe,
  tomTatClb,
} from "@/lib/clb";
import {
  TOI,
  type BaiDang,
  type CauLacBo,
  type NguoiDung,
  type TinNhanClb,
} from "@/lib/db";
import { chuyenSac } from "@/lib/mauNen";
import { kho } from "@/lib/repo";
import { duongDanSach, taiNhieuSach, taiSach, type SachHienThi } from "@/lib/sachRef";
import { napDuLieuMau } from "@/lib/seed";
import { moTaThoiGian } from "@/lib/thoiGian";

export default function TrangMotCauLacBo({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return (
    <Suspense
      fallback={
        <div className={`${KHUNG_TRANG} py-8`}>
          <p style={{ color: "var(--chu-mo)" }}>Đang mở…</p>
        </div>
      }
    >
      <NoiDungClb id={id} />
    </Suspense>
  );
}

function NoiDungClb({ id }: { id: string }) {
  const thamSo = useSearchParams();
  const tab = tabHopLe(thamSo.get("tab"));

  const [clb, setClb] = useState<CauLacBo | null | undefined>(undefined);
  const [nguoi, setNguoi] = useState<Map<string, NguoiDung>>(new Map());
  const [sachChung, setSachChung] = useState<SachHienThi | undefined>(undefined);
  const [baiDang, setBaiDang] = useState<BaiDang[]>([]);
  const [sach, setSach] = useState<Map<string, SachHienThi>>(new Map());
  const [chat, setChat] = useState<TinNhanClb[]>([]);

  const napLai = useCallback(async () => {
    await napDuLieuMau();
    const [c, nd, bd, tn] = await Promise.all([
      kho.layMotCauLacBo(id),
      kho.layTatCaNguoiDung(),
      kho.layBaiDangCuaClb(id),
      kho.layChatClb(id),
    ]);
    setClb(c ?? null);
    setNguoi(new Map(nd.map((n) => [n.id, n])));
    setBaiDang(bd);
    setChat(tn);
    setSachChung(c?.sachRef ? await taiSach(c.sachRef) : undefined);
    setSach(
      await taiNhieuSach(
        bd.map((b) => b.sachRef).filter((r): r is string => Boolean(r)),
      ),
    );
  }, [id]);

  useEffect(() => {
    void napLai();
  }, [napLai]);

  const tenCua = useCallback(
    (nguoiId: string) =>
      nguoiId === TOI
        ? (nguoi.get(TOI)?.ten ?? "Bạn")
        : (nguoi.get(nguoiId)?.ten ?? "Người đọc"),
    [nguoi],
  );

  const anhCuaNhom = useMemo(() => gomAnhCuaClb(baiDang), [baiDang]);

  async function doiThamGia() {
    if (!clb) return;
    const dang = clb.thanhVienIds.includes(TOI);
    await kho.datThamGiaCauLacBo(clb.id, !dang);
    setClb({
      ...clb,
      daThamGia: !dang,
      thanhVienIds: dang
        ? clb.thanhVienIds.filter((v) => v !== TOI)
        : [...clb.thanhVienIds, TOI],
    });
  }

  async function doiThich(baiId: string) {
    await kho.doiThichBaiDang(baiId);
    setBaiDang(await kho.layBaiDangCuaClb(id));
  }

  async function guiTin(noiDung: string) {
    const tn: TinNhanClb = {
      id: crypto.randomUUID(),
      clbId: id,
      tacGiaId: TOI,
      noiDung,
      createdAt: Date.now(),
    };
    await kho.guiChatClb(tn);
    setChat((cu) => [...cu, tn]);
  }

  if (clb === undefined) {
    return (
      <div className={`${KHUNG_TRANG} py-8`}>
        <p style={{ color: "var(--chu-mo)" }}>Đang mở…</p>
      </div>
    );
  }

  if (clb === null) {
    return (
      <div className={`${KHUNG_TRANG} py-8`}>
        <p className="mb-3">Không tìm thấy câu lạc bộ này.</p>
        <Link href="/cong-dong/clb" style={{ color: "var(--nhan)" }}>
          Về danh sách câu lạc bộ
        </Link>
      </div>
    );
  }

  const daVao = quyenDang(clb, TOI);
  const tomTat = tomTatClb(clb, baiDang, chat);

  return (
    <>
      <HeaderApp
        tieuDe={clb.ten}
        giua
        quayLai="/cong-dong/clb"
        macDinh={false}
        hanhDong={<NutChiaSeNhom ten={clb.ten} />}
      />

      <div className={KHUNG_TRANG}>
        <ThanhTabNgang
          muc={TAB_CLB.map((t) => ({
            khoa: t.ma,
            nhan:
              t.ma === "anh" && anhCuaNhom.length > 0
                ? `${t.nhan} ${anhCuaNhom.length}`
                : t.nhan,
            href: `/cong-dong/clb/${id}?tab=${t.ma}`,
          }))}
          dangMo={tab}
        />

        {tab === "trang-chu" && (
          <TabTrangChu
            clb={clb}
            tomTat={tomTat}
            daVao={daVao}
            sachChung={sachChung}
            tenCua={tenCua}
            onDoiThamGia={() => void doiThamGia()}
          />
        )}

        {tab === "bai-dang" && (
          <TabBaiDang
            clbId={id}
            daVao={daVao}
            baiDang={baiDang}
            sach={sach}
            sachChung={sachChung}
            tenCua={tenCua}
            onThich={(baiId) => void doiThich(baiId)}
          />
        )}

        {tab === "anh" && <TabAnh anhIds={anhCuaNhom} />}

        {tab === "chat" && (
          <TabChat
            chat={chat}
            daVao={daVao}
            tenCua={tenCua}
            onGui={(chu) => void guiTin(chu)}
          />
        )}
      </div>

      {/* Nút viết bài nổi trên nội dung, chỉ hiện với thành viên và chỉ ở hai
          tab có bài — tab chat đã có ô nhập dính đáy, thêm nút nữa là chồng lên. */}
      {daVao && (tab === "trang-chu" || tab === "bai-dang") && (
        <Link
          href={`/viet?clb=${id}`}
          aria-label="Viết bài cho nhóm"
          className="fixed right-4 bottom-24 z-30 flex h-14 w-14 items-center justify-center rounded-full text-3xl leading-none lg:bottom-8"
          style={{
            background: "var(--nhan)",
            color: "var(--chu-nhat)",
            boxShadow: "0 6px 16px color-mix(in srgb, var(--nhan) 45%, transparent)",
          }}
        >
          +
        </Link>
      )}
    </>
  );
}

/**
 * Chia sẻ nhóm: dùng bảng chia sẻ của hệ điều hành nếu có, không thì chép
 * đường dẫn vào bộ nhớ tạm rồi báo ngay trên nút.
 */
function NutChiaSeNhom({ ten }: { ten: string }) {
  const [daChep, setDaChep] = useState(false);

  async function chiaSe() {
    const duongDan = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: ten, url: duongDan });
        return;
      } catch {
        // Người dùng đóng bảng chia sẻ: coi như không làm gì.
        return;
      }
    }
    await navigator.clipboard.writeText(duongDan);
    setDaChep(true);
    setTimeout(() => setDaChep(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={() => void chiaSe()}
      aria-label={daChep ? "Đã chép đường dẫn" : "Chia sẻ nhóm"}
      className="flex h-11 items-center justify-center px-2"
      style={daChep ? { color: "var(--nhan)" } : undefined}
    >
      {daChep ? (
        <span className="text-[13px] font-semibold">Đã chép</span>
      ) : (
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
          <path d="M12 3v12M8.5 6.5 12 3l3.5 3.5" />
          <path d="M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6" />
        </svg>
      )}
    </button>
  );
}

function TabTrangChu({
  clb,
  tomTat,
  daVao,
  sachChung,
  tenCua,
  onDoiThamGia,
}: {
  clb: CauLacBo;
  tomTat: { soThanhVien: number; soBai: number; hoatDongLuc: number };
  daVao: boolean;
  sachChung?: SachHienThi;
  tenCua: (id: string) => string;
  onDoiThamGia: () => void;
}) {
  return (
    <>
      {/* Ảnh bìa nhóm chưa có ảnh thật; dải màu sinh từ tên nhóm. */}
      <div
        className="-mx-4 aspect-[16/10]"
        style={{ background: chuyenSac(clb.ten) }}
        aria-hidden
      />

      <div className="-mt-8 flex items-end gap-3">
        <span className="relative">
          <Avatar ten={clb.ten} co={64} />
          <span
            className="absolute -top-1 -right-1 text-lg"
            aria-label="Nhóm có chủ nhóm"
          >
            👑
          </span>
        </span>
      </div>

      <h1 className="mt-3 text-[22px] leading-snug font-bold">{clb.ten}</h1>
      <p className="mt-1 text-[13px]" style={{ color: "var(--chu-mo)" }}>
        {tomTat.soThanhVien} thành viên · {tomTat.soBai} bài · hoạt động{" "}
        {moTaThoiGian(tomTat.hoatDongLuc)}
      </p>

      {clb.hashtag && clb.hashtag.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {clb.hashtag.map((h) => (
            <li
              key={h}
              className="rounded-full px-3 py-1 text-[13px] font-semibold"
              style={{ background: "var(--nhan-mo)", color: "var(--nhan)" }}
            >
              #{h}
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={onDoiThamGia}
        className="mt-4 min-h-[48px] w-full rounded-xl text-sm font-semibold"
        style={
          daVao
            ? { background: "var(--nen-phu)", color: "var(--chu-mo)" }
            : { background: "var(--nhan)", color: "var(--chu-nhat)" }
        }
      >
        {daVao ? "Rời câu lạc bộ" : "Xin vào nhóm"}
      </button>

      <p className="mt-4 text-[15px] whitespace-pre-line">{clb.moTa}</p>
      <p className="mt-2 text-[13px]" style={{ color: "var(--chu-mo)" }}>
        Sinh hoạt: {clb.lich}
      </p>

      {sachChung && (
        <>
          <div className="mt-4">
            <DaiNgan />
          </div>
          <section className="py-4">
            <TieuDeMuc tieuDe="Sách tháng này" />
            <Link
              href={duongDanSach(sachChung)}
              className="block rounded-2xl p-4"
              style={{ background: "var(--nen-phu)" }}
            >
              <span className="block font-semibold">{sachChung.title}</span>
              <span
                className="block text-[13px]"
                style={{ color: "var(--chu-mo)" }}
              >
                {sachChung.author}
              </span>
            </Link>
          </section>
        </>
      )}

      {clb.noiQuy && (
        <>
          <DaiNgan />
          <section className="py-4">
            <TieuDeMuc tieuDe="📌 Nội quy nhóm" />
            <p
              className="rounded-2xl p-4 text-[14px] whitespace-pre-line"
              style={{ background: "var(--nen-phu)" }}
            >
              {clb.noiQuy}
            </p>
          </section>
        </>
      )}

      <DaiNgan />

      <section className="py-4">
        <TieuDeMuc tieuDe={`Thành viên (${clb.thanhVienIds.length})`} />
        <ul className="flex flex-col gap-3">
          {clb.thanhVienIds.map((v) => {
            const laQuanTri = v === clb.quanTriId;
            const ten = tenCua(v);
            return (
              <li key={v} className="flex items-center gap-3">
                <Avatar ten={ten} co={40} />
                {v === TOI ? (
                  <span className="text-[15px]">{ten} (bạn)</span>
                ) : (
                  <Link href={`/nguoi-dung/${v}`} className="text-[15px]">
                    {ten}
                  </Link>
                )}
                {laQuanTri && (
                  <span
                    className="rounded-full px-2 py-0.5 text-[12px] font-semibold"
                    style={{
                      background: "var(--nhan-mo)",
                      color: "var(--nhan)",
                    }}
                  >
                    👑 Chủ nhóm
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

function TabBaiDang({
  clbId,
  daVao,
  baiDang,
  sach,
  sachChung,
  tenCua,
  onThich,
}: {
  clbId: string;
  daVao: boolean;
  baiDang: BaiDang[];
  sach: Map<string, SachHienThi>;
  sachChung?: SachHienThi;
  tenCua: (id: string) => string;
  onThich: (baiId: string) => void;
}) {
  return (
    <>
      {sachChung && (
        <div
          className="mb-4 rounded-2xl p-4 text-[14px]"
          style={{ background: "var(--nhan-mo)" }}
        >
          📌 Sách tháng này:{" "}
          <Link
            href={duongDanSach(sachChung)}
            className="font-semibold"
            style={{ color: "var(--nhan)" }}
          >
            {sachChung.title}
          </Link>
        </div>
      )}

      {daVao ? (
        <Link
          href={`/viet?clb=${clbId}`}
          className="mb-4 block min-h-[48px] rounded-xl px-4 text-[14px] leading-[48px]"
          style={{ background: "var(--nen-phu)", color: "var(--chu-mo)" }}
        >
          ✍️ Viết bài cho nhóm…
        </Link>
      ) : (
        <p className="mb-4 text-[14px]" style={{ color: "var(--chu-mo)" }}>
          Xin vào câu lạc bộ rồi mới đăng bài được.
        </p>
      )}

      {baiDang.length === 0 ? (
        <p style={{ color: "var(--chu-mo)" }}>
          Nhóm chưa có bài nào. Bạn mở lời trước cũng được.
        </p>
      ) : (
        <ul>
          {baiDang.map((b, i) => (
            <li key={b.id}>
              {i > 0 && <DaiNgan day={1} />}
              {b.hashtag && b.hashtag.length > 0 && (
                <p
                  className="pt-4 text-[13px] font-semibold"
                  style={{ color: "var(--nhan)" }}
                >
                  {b.hashtag.map((h) => `#${h}`).join(" ")}
                </p>
              )}
              <TheGhiChep
                kieuThe="bang-tin"
                tenTacGia={tenCua(b.tacGiaId)}
                tacGiaId={b.tacGiaId === TOI ? undefined : b.tacGiaId}
                kieu={b.kieu}
                noiDung={b.noiDung}
                createdAt={b.createdAt}
                thich={b.thich}
                daThich={b.daThich}
                sachNhung={b.sachRef ? sach.get(b.sachRef) : undefined}
                diem={b.diem}
                anhIds={b.anhIds}
                soBinhLuan={b.binhLuan.length}
                onThich={() => onThich(b.id)}
              />
              {b.thich === 0 && (
                <p
                  className="pb-2 text-[13px]"
                  style={{ color: "var(--chu-mo)" }}
                >
                  Hãy là người thả tim đầu tiên.
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function TabAnh({ anhIds }: { anhIds: string[] }) {
  const url = useNhieuAnh(anhIds);
  const [dangMo, setDangMo] = useState<string | null>(null);

  if (anhIds.length === 0) {
    return (
      <p style={{ color: "var(--chu-mo)" }}>
        Nhóm chưa có ảnh nào. Ảnh trong bài đăng của nhóm sẽ gom về đây.
      </p>
    );
  }

  return (
    <>
      {/* Hai cột kiểu masonry: ảnh giữ đúng tỉ lệ gốc thay vì bị ép vuông. */}
      <div className="columns-2 gap-1.5">
        {anhIds.map((id) => (
          <div key={id} className="mb-1.5 break-inside-avoid">
            {url.get(id) && (
              <button
                type="button"
                onClick={() => setDangMo(id)}
                className="block w-full overflow-hidden rounded-xl"
                style={{ background: "var(--nen-phu)" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- ảnh là blob trong IndexedDB */}
                <img
                  src={url.get(id)}
                  alt=""
                  className="block h-auto w-full"
                  loading="lazy"
                />
              </button>
            )}
          </div>
        ))}
      </div>

      {dangMo && url.get(dangMo) && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Ảnh phóng to"
          onClick={() => setDangMo(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,.85)" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh là blob trong IndexedDB */}
          <img
            src={url.get(dangMo)}
            alt=""
            className="max-h-full max-w-full object-contain"
          />
          <button
            type="button"
            onClick={() => setDangMo(null)}
            aria-label="Đóng ảnh"
            className="absolute top-3 right-3 flex h-11 w-11 items-center justify-center rounded-full text-xl"
            style={{ background: "rgba(255,255,255,.15)", color: "#fff" }}
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}

function TabChat({
  chat,
  daVao,
  tenCua,
  onGui,
}: {
  chat: TinNhanClb[];
  daVao: boolean;
  tenCua: (id: string) => string;
  onGui: (noiDung: string) => void;
}) {
  const [chu, setChu] = useState("");
  const day = useRef<HTMLDivElement>(null);
  const nhom = useMemo(() => gomTinTheoNgay(chat), [chat]);

  // Khung chat đọc từ dưới lên, nên mỗi lần có tin mới phải kéo xuống đáy.
  useEffect(() => {
    day.current?.scrollIntoView({ block: "end" });
  }, [chat.length]);

  function gui() {
    const noiDung = chu.trim();
    if (!noiDung) return;
    onGui(noiDung);
    setChu("");
  }

  return (
    <>
      {nhom.length === 0 ? (
        <p className="mb-4" style={{ color: "var(--chu-mo)" }}>
          Chưa ai nói gì.
        </p>
      ) : (
        <div className="mb-4 flex flex-col gap-5">
          {nhom.map((n) => (
            <section key={n.ngay}>
              <p
                className="mb-3 text-center text-[12px]"
                style={{ color: "var(--chu-mo)" }}
              >
                {nhanNgayChat(n.ngay)}
              </p>
              <ul className="flex flex-col gap-3">
                {n.tin.map((t) => {
                  const cuaToi = t.tacGiaId === TOI;
                  return (
                    <li
                      key={t.id}
                      className={`flex gap-2 ${cuaToi ? "flex-row-reverse" : ""}`}
                    >
                      {!cuaToi && <Avatar ten={tenCua(t.tacGiaId)} co={40} />}
                      <div className="max-w-[78%]">
                        {!cuaToi && (
                          <p
                            className="mb-1 text-[12px]"
                            style={{ color: "var(--chu-mo)" }}
                          >
                            {tenCua(t.tacGiaId)}
                          </p>
                        )}
                        {/* Giờ nằm cạnh bong bóng chứ không xuống dòng, đúng
                            lối chat: bong bóng của mình thì giờ ở bên trái. */}
                        <div
                          className={`flex items-end gap-1.5 ${
                            cuaToi ? "flex-row-reverse" : ""
                          }`}
                        >
                          <p
                            className="rounded-2xl px-3 py-2 text-[15px] whitespace-pre-line"
                            style={
                              cuaToi
                                ? {
                                    background: "var(--nhan)",
                                    color: "var(--chu-nhat)",
                                  }
                                : { background: "var(--nen-phu)" }
                            }
                          >
                            {t.noiDung}
                          </p>
                          <span
                            className="shrink-0 text-[11px]"
                            style={{ color: "var(--chu-mo)" }}
                          >
                            {moTaThoiGian(t.createdAt)}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          <div ref={day} />
        </div>
      )}

      {daVao ? (
        // Ô nhắn dính đáy màn hình, nằm ngay trên thanh tab dưới.
        <div
          className="sticky bottom-20 z-20 -mx-4 flex gap-2 px-4 py-2 lg:bottom-0"
          style={{ background: "var(--nen)" }}
        >
          <input
            value={chu}
            onChange={(e) => setChu(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") gui();
            }}
            aria-label="Nhắn cho nhóm"
            placeholder="Nhắn vài câu với nhóm…"
            className="min-h-[48px] flex-1 rounded-full px-4 text-[15px] outline-none"
            style={{ background: "var(--nen-phu)", color: "var(--chu)" }}
          />
          <button
            type="button"
            onClick={gui}
            className="min-h-[48px] shrink-0 rounded-full px-5 text-sm font-semibold"
            style={{ background: "var(--nhan)", color: "var(--chu-nhat)" }}
          >
            Gửi
          </button>
        </div>
      ) : (
        <p style={{ color: "var(--chu-mo)" }}>
          Xin vào câu lạc bộ rồi mới nhắn được.
        </p>
      )}
    </>
  );
}
