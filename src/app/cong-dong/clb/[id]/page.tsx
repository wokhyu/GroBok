"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Avatar } from "@/components/chung/Avatar";
import { useNhieuAnh } from "@/components/chung/LuoiAnh";
import { TheGhiChep } from "@/components/chung/TheGhiChep";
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
        <div className="mx-auto max-w-3xl px-4 py-8">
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
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p style={{ color: "var(--chu-mo)" }}>Đang mở…</p>
      </div>
    );
  }

  if (clb === null) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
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
    <div className="mx-auto max-w-3xl px-4 py-6">
      <Link
        href="/cong-dong/clb"
        className="mb-4 inline-flex min-h-11 items-center text-sm"
        style={{ color: "var(--nhan)" }}
      >
        ← Câu lạc bộ
      </Link>

      <header className="mb-4">
        <h1 className="text-2xl font-bold tracking-tight">{clb.ten}</h1>
        <p className="mt-1 text-sm" style={{ color: "var(--chu-mo)" }}>
          {tomTat.soThanhVien} thành viên · {tomTat.soBai} bài · hoạt động{" "}
          {moTaThoiGian(tomTat.hoatDongLuc)}
        </p>

        {clb.hashtag && clb.hashtag.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-2">
            {clb.hashtag.map((h) => (
              <li
                key={h}
                className="rounded-lg px-2 py-1 text-xs font-medium"
                style={{ background: "var(--nhan-mo)", color: "var(--nhan)" }}
              >
                #{h}
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          onClick={() => void doiThamGia()}
          className="mt-3 min-h-[44px] rounded-xl px-5 text-sm font-medium"
          style={
            daVao
              ? { border: "1px solid var(--vien)", color: "var(--chu)" }
              : { background: "var(--nhan)", color: "#fff" }
          }
        >
          {daVao ? "Rời câu lạc bộ" : "Xin vào"}
        </button>
      </header>

      <nav
        className="mb-5 flex gap-1 overflow-x-auto border-b"
        style={{ borderColor: "var(--vien)" }}
      >
        {TAB_CLB.map((t) => {
          const dangMo = t.ma === tab;
          return (
            <Link
              key={t.ma}
              href={`/cong-dong/clb/${id}?tab=${t.ma}`}
              scroll={false}
              aria-current={dangMo ? "page" : undefined}
              className="min-h-[44px] shrink-0 border-b-2 px-4 text-sm font-medium leading-[44px]"
              style={{
                borderColor: dangMo ? "var(--nhan)" : "transparent",
                color: dangMo ? "var(--nhan)" : "var(--chu-mo)",
              }}
            >
              {t.nhan}
              {t.ma === "anh" && anhCuaNhom.length > 0
                ? ` ${anhCuaNhom.length}`
                : ""}
            </Link>
          );
        })}
      </nav>

      {tab === "trang-chu" && (
        <TabTrangChu
          clb={clb}
          sachChung={sachChung}
          tenCua={tenCua}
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
  );
}

function TabTrangChu({
  clb,
  sachChung,
  tenCua,
}: {
  clb: CauLacBo;
  sachChung?: SachHienThi;
  tenCua: (id: string) => string;
}) {
  return (
    <>
      <p className="mb-4 whitespace-pre-line">{clb.moTa}</p>

      <p className="mb-5 text-sm" style={{ color: "var(--chu-mo)" }}>
        Sinh hoạt: {clb.lich}
      </p>

      {sachChung && (
        <section className="mb-5">
          <h2 className="mb-2 text-lg font-semibold">Sách tháng này</h2>
          <Link
            href={duongDanSach(sachChung)}
            className="block rounded-xl p-3"
            style={{ background: "var(--nen-phu)" }}
          >
            <span className="block font-medium">{sachChung.title}</span>
            <span className="block text-sm" style={{ color: "var(--chu-mo)" }}>
              {sachChung.author}
            </span>
          </Link>
        </section>
      )}

      {clb.noiQuy && (
        <section
          className="mb-5 rounded-xl border p-4"
          style={{ borderColor: "var(--vien)", background: "var(--nen-noi)" }}
        >
          <h2 className="mb-2 text-base font-semibold">📌 Nội quy nhóm</h2>
          <p className="whitespace-pre-line text-sm">{clb.noiQuy}</p>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-lg font-semibold">
          Thành viên ({clb.thanhVienIds.length})
        </h2>
        <ul className="flex flex-col gap-2">
          {clb.thanhVienIds.map((v) => {
            const laQuanTri = v === clb.quanTriId;
            const ten = tenCua(v);
            return (
              <li key={v} className="flex items-center gap-3">
                <Avatar ten={ten} co={36} />
                {v === TOI ? (
                  <span className="text-sm">{ten} (bạn)</span>
                ) : (
                  <Link href={`/nguoi-dung/${v}`} className="text-sm">
                    {ten}
                  </Link>
                )}
                {laQuanTri && (
                  <span
                    className="rounded-md px-2 py-0.5 text-xs font-medium"
                    style={{ background: "var(--nhan-mo)", color: "var(--nhan)" }}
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
          className="mb-4 rounded-xl border p-3 text-sm"
          style={{ borderColor: "var(--nhan)", background: "var(--nhan-mo)" }}
        >
          📌 Sách tháng này:{" "}
          <Link href={duongDanSach(sachChung)} className="font-medium">
            {sachChung.title}
          </Link>
        </div>
      )}

      {daVao ? (
        <Link
          href={`/viet?clb=${clbId}`}
          className="mb-4 block min-h-[44px] rounded-xl border border-dashed px-4 text-sm leading-[44px]"
          style={{ borderColor: "var(--vien)", color: "var(--chu-mo)" }}
        >
          ✍️ Viết bài cho nhóm…
        </Link>
      ) : (
        <p className="mb-4 text-sm" style={{ color: "var(--chu-mo)" }}>
          Xin vào câu lạc bộ rồi mới đăng bài được.
        </p>
      )}

      {baiDang.length === 0 ? (
        <p style={{ color: "var(--chu-mo)" }}>
          Nhóm chưa có bài nào. Bạn mở lời trước cũng được.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {baiDang.map((b) => (
            <li key={b.id}>
              <TheGhiChep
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
      <ul className="grid grid-cols-3 gap-1">
        {anhIds.map((id) => (
          <li
            key={id}
            className="aspect-square"
            style={{ background: "var(--nen-phu)" }}
          >
            {url.get(id) && (
              <button
                type="button"
                onClick={() => setDangMo(id)}
                className="block h-full w-full"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- ảnh là blob trong IndexedDB */}
                <img
                  src={url.get(id)}
                  alt=""
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </button>
            )}
          </li>
        ))}
      </ul>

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
        <div className="mb-4 flex flex-col gap-4">
          {nhom.map((n) => (
            <section key={n.ngay}>
              <p
                className="mb-3 text-center text-xs"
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
                      {!cuaToi && <Avatar ten={tenCua(t.tacGiaId)} co={32} />}
                      <div className={`max-w-[78%] ${cuaToi ? "text-right" : ""}`}>
                        {!cuaToi && (
                          <p
                            className="mb-1 text-xs"
                            style={{ color: "var(--chu-mo)" }}
                          >
                            {tenCua(t.tacGiaId)}
                          </p>
                        )}
                        <p
                          className="inline-block rounded-2xl px-3 py-2 text-left text-sm whitespace-pre-line"
                          style={
                            cuaToi
                              ? { background: "var(--nhan)", color: "#fff" }
                              : { background: "var(--nen-phu)" }
                          }
                        >
                          {t.noiDung}
                        </p>
                        <p
                          className="mt-1 text-xs"
                          style={{ color: "var(--chu-mo)" }}
                        >
                          {moTaThoiGian(t.createdAt)}
                        </p>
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
        <div className="flex gap-2">
          <input
            value={chu}
            onChange={(e) => setChu(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") gui();
            }}
            aria-label="Nhắn cho nhóm"
            placeholder="Nhắn vài câu với nhóm…"
            className="min-h-[44px] flex-1 rounded-lg border px-3 text-sm"
            style={{
              borderColor: "var(--vien)",
              background: "var(--nen-phu)",
              color: "var(--chu)",
            }}
          />
          <button
            type="button"
            onClick={gui}
            className="min-h-[44px] rounded-lg px-4 text-sm font-medium"
            style={{ background: "var(--nhan)", color: "#fff" }}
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
