"use client";

import { useEffect, useState } from "react";
import { Chip } from "@/components/chung/Chip";
import { THE_LOAI } from "@/data/theLoai";
import { useSettings } from "@/hooks/useSettings";
import { db } from "@/lib/db";
import { kho } from "@/lib/repo";
import { DANH_SACH_THEME } from "@/lib/theme";
import { layDanhSachGiong, locGiongViet } from "@/lib/tts";

export default function TrangCaiDat() {
  const { caiDat, capNhat } = useSettings();
  const [giong, setGiong] = useState<SpeechSynthesisVoice[]>([]);
  const [dungLuong, setDungLuong] = useState<string | null>(null);
  const [soSach, setSoSach] = useState<number | null>(null);

  useEffect(() => {
    void layDanhSachGiong().then(setGiong);
    void db.books.count().then(setSoSach);

    void navigator.storage?.estimate?.().then((e) => {
      if (e.usage == null) return;
      const dung = (e.usage / (1024 * 1024)).toFixed(1);
      const tong = e.quota ? ` / ${(e.quota / (1024 * 1024)).toFixed(0)} MB` : "";
      setDungLuong(`${dung} MB${tong}`);
    });
  }, []);

  const giongViet = locGiongViet(giong);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold tracking-tight">Cài đặt</h1>

      <Muc tieuDe="Giao diện">
        <div className="flex gap-2">
          {DANH_SACH_THEME.map((t) => (
            <button
              key={t.gia_tri}
              type="button"
              onClick={() => capNhat({ theme: t.gia_tri })}
              className="min-h-11 rounded-lg border px-4 py-2 text-sm"
              style={{
                borderColor:
                  caiDat.theme === t.gia_tri ? "var(--nhan)" : "var(--vien)",
              }}
            >
              {t.nhan}
            </button>
          ))}
        </div>
      </Muc>

      <Muc tieuDe="Mục tiêu đọc mỗi ngày">
        <label className="flex items-center gap-3">
          <input
            type="number"
            min={1}
            max={600}
            value={caiDat.dailyGoalMinutes}
            onChange={(e) =>
              capNhat({
                dailyGoalMinutes: Math.max(1, Number(e.target.value) || 1),
              })
            }
            className="w-24 min-h-11 rounded-lg border px-3 py-2 text-sm"
            style={{
              borderColor: "var(--vien)",
              background: "var(--nen-phu)",
              color: "var(--chu)",
            }}
          />
          <span className="text-sm" style={{ color: "var(--chu-mo)" }}>
            phút mỗi ngày
          </span>
        </label>
        <p className="mt-2 text-xs" style={{ color: "var(--chu-mo)" }}>
          Một ngày được tính vào chuỗi khi bạn đọc từ 1 phút trở lên.
        </p>
      </Muc>

      <Muc tieuDe="Mục tiêu số cuốn mỗi năm">
        <label className="flex items-center gap-3">
          <input
            type="number"
            min={1}
            max={365}
            value={caiDat.mucTieuNam}
            onChange={(e) =>
              capNhat({ mucTieuNam: Math.max(1, Number(e.target.value) || 1) })
            }
            className="w-24 min-h-11 rounded-lg border px-3 py-2 text-sm"
            style={{
              borderColor: "var(--vien)",
              background: "var(--nen-phu)",
              color: "var(--chu)",
            }}
          />
          <span className="text-sm" style={{ color: "var(--chu-mo)" }}>
            cuốn mỗi năm
          </span>
        </label>
        <p className="mt-2 text-xs" style={{ color: "var(--chu-mo)" }}>
          Vòng mục tiêu ở trang hồ sơ đếm những cuốn bạn chuyển sang “đã đọc”
          trong năm nay.
        </p>
      </Muc>

      <Muc tieuDe="Thể loại quan tâm">
        <div className="flex flex-wrap gap-2">
          {THE_LOAI.map((t) => (
            <Chip
              key={t.ma}
              nhan={`${t.bieuTuong} ${t.nhan}`}
              chon={caiDat.interests.includes(t.ma)}
              onClick={() =>
                capNhat({
                  interests: caiDat.interests.includes(t.ma)
                    ? caiDat.interests.filter((m) => m !== t.ma)
                    : [...caiDat.interests, t.ma],
                })
              }
            />
          ))}
        </div>
        <p className="mt-3 text-xs" style={{ color: "var(--chu-mo)" }}>
          Chọn thể loại bạn hay đọc, phần gợi ý ở trang khám phá sẽ bám theo đó.
          Không chọn gì cũng được, khi ấy gợi ý đi theo mức phổ biến.
        </p>
      </Muc>

      <Muc tieuDe="Giọng đọc">
        {giong.length === 0 ? (
          <p className="text-sm" style={{ color: "var(--chu-mo)" }}>
            Trình duyệt này chưa cung cấp giọng đọc nào.
          </p>
        ) : (
          <>
            <select
              value={caiDat.ttsVoiceUri ?? giongViet[0]?.voiceURI ?? ""}
              onChange={(e) => capNhat({ ttsVoiceUri: e.target.value })}
              className="w-full min-h-11 rounded-lg border px-3 py-2 text-sm"
              style={{
                borderColor: "var(--vien)",
                background: "var(--nen-phu)",
                color: "var(--chu)",
              }}
            >
              {giong.map((g) => (
                <option key={g.voiceURI} value={g.voiceURI}>
                  {g.name} ({g.lang})
                </option>
              ))}
            </select>

            {giongViet.length === 0 && (
              <p className="mt-2 text-xs" style={{ color: "var(--chu-mo)" }}>
                Máy này chưa có giọng tiếng Việt. Trên Windows: Settings → Time
                &amp; language → Speech → Add voices, chọn Vietnamese rồi khởi
                động lại trình duyệt.
              </p>
            )}
          </>
        )}
      </Muc>

      <Muc tieuDe="Dữ liệu">
        <dl className="space-y-1 text-sm">
          <div className="flex justify-between">
            <dt style={{ color: "var(--chu-mo)" }}>Số sách trong thư viện</dt>
            <dd className="tabular-nums">{soSach ?? "…"}</dd>
          </div>
          <div className="flex justify-between">
            <dt style={{ color: "var(--chu-mo)" }}>Dung lượng đã dùng</dt>
            <dd className="tabular-nums">{dungLuong ?? "…"}</dd>
          </div>
        </dl>

        <p className="mt-3 text-xs" style={{ color: "var(--chu-mo)" }}>
          Toàn bộ sách và tiến độ đọc nằm trong trình duyệt trên máy bạn, không
          gửi đi đâu cả. Xoá dữ liệu duyệt web của trình duyệt sẽ xoá luôn thư
          viện.
        </p>

        <button
          type="button"
          onClick={() => void xoaToanBo()}
          className="mt-4 min-h-11 rounded-lg border px-4 py-2 text-sm"
          style={{ borderColor: "var(--vien)", color: "#b91c1c" }}
        >
          Xoá toàn bộ dữ liệu
        </button>
      </Muc>
    </div>
  );
}

async function xoaToanBo() {
  const chac = window.confirm(
    "Xoá toàn bộ sách, tiến độ đọc và thống kê? Thao tác này không hoàn tác được.",
  );
  if (!chac) return;

  const ds = await kho.layDanhSachSach();
  await Promise.all(ds.map((s) => kho.xoaSach(s.id)));
  window.location.href = "/";
}

function Muc({
  tieuDe,
  children,
}: {
  tieuDe: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className="mb-6 rounded-xl border p-4"
      style={{ borderColor: "var(--vien)" }}
    >
      <h2 className="mb-3 text-sm font-semibold uppercase" style={{ color: "var(--chu-mo)" }}>
        {tieuDe}
      </h2>
      {children}
    </section>
  );
}
