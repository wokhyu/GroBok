"use client";

import type { TrangThaiTts } from "@/lib/tts";

interface Props {
  trangThai: TrangThaiTts;
  cauHienTai: string;
  giong: SpeechSynthesisVoice[];
  giongDangChon?: string;
  toc_do: number;
  coGiongViet: boolean;
  onPhat: () => void;
  onTamDung: () => void;
  onTiepTuc: () => void;
  onDung: () => void;
  onDoiGiong: (uri: string) => void;
  onDoiTocDo: (v: number) => void;
}

const TOC_DO = [0.75, 1, 1.25, 1.5, 1.75, 2];

/** Thanh điều khiển đọc to, hiện ở đáy trình đọc. */
export function ThanhTts({
  trangThai,
  cauHienTai,
  giong,
  giongDangChon,
  toc_do,
  coGiongViet,
  onPhat,
  onTamDung,
  onTiepTuc,
  onDung,
  onDoiGiong,
  onDoiTocDo,
}: Props) {
  const dangDoc = trangThai === "dang-doc";
  const tamDung = trangThai === "tam-dung";

  return (
    <div
      className="border-t px-4 py-3"
      style={{ borderColor: "var(--vien)", background: "var(--nen-phu)" }}
    >
      {!coGiongViet && (
        <p className="mb-2 text-xs" style={{ color: "var(--chu-mo)" }}>
          Máy này chưa có giọng đọc tiếng Việt. Trên Windows, vào Settings → Time
          &amp; language → Speech để cài thêm gói giọng tiếng Việt, hoặc chọn tạm
          một giọng khác bên dưới.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {trangThai === "dung" ? (
          <button
            type="button"
            onClick={onPhat}
            className="min-h-[44px] rounded-lg px-4 text-sm font-medium"
            style={{ background: "var(--nhan)", color: "var(--chu-nhat)" }}
          >
            Nghe trang này
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={dangDoc ? onTamDung : onTiepTuc}
              className="min-h-[44px] rounded-lg px-4 text-sm font-medium"
              style={{ background: "var(--nhan)", color: "var(--chu-nhat)" }}
            >
              {dangDoc ? "Tạm dừng" : "Tiếp tục"}
            </button>
            <button
              type="button"
              onClick={onDung}
              className="min-h-[44px] rounded-lg px-3 text-sm"
              style={{ background: "var(--nen)", color: "var(--chu)" }}
            >
              Dừng
            </button>
          </>
        )}

        <label className="flex items-center gap-1 text-sm">
          <span style={{ color: "var(--chu-mo)" }}>Tốc độ</span>
          <select
            value={toc_do}
            onChange={(e) => onDoiTocDo(Number(e.target.value))}
            className="min-h-[44px] rounded-lg border px-2 text-sm"
            style={{
              borderColor: "var(--vien)",
              background: "var(--nen)",
              color: "var(--chu)",
            }}
          >
            {TOC_DO.map((t) => (
              <option key={t} value={t}>
                {t}×
              </option>
            ))}
          </select>
        </label>

        {giong.length > 0 && (
          <label className="flex min-w-0 flex-1 items-center gap-1 text-sm">
            <span style={{ color: "var(--chu-mo)" }}>Giọng</span>
            <select
              value={giongDangChon ?? ""}
              onChange={(e) => onDoiGiong(e.target.value)}
              className="min-h-[44px] min-w-0 flex-1 rounded-lg border px-2 text-sm"
              style={{
                borderColor: "var(--vien)",
                background: "var(--nen)",
                color: "var(--chu)",
              }}
            >
              {giong.map((g) => (
                <option key={g.voiceURI} value={g.voiceURI}>
                  {g.name} ({g.lang})
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {(dangDoc || tamDung) && cauHienTai && (
        <p
          className="mt-2 line-clamp-2 text-sm italic"
          style={{ color: "var(--chu-mo)" }}
        >
          {cauHienTai}
        </p>
      )}
    </div>
  );
}
