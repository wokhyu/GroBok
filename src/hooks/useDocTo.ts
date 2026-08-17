"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { DieuKhienDoc } from "@/components/reader/types";
import { BoDocSach, layDanhSachGiong, locGiongViet, type TrangThaiTts } from "@/lib/tts";
import { tachCau } from "@/lib/vietnamese";

interface TuyChon {
  dieuKhien: React.RefObject<DieuKhienDoc | null>;
  tocDo: number;
  voiceUri?: string;
}

/** Chờ trình đọc vẽ xong trang mới sau khi lật. */
const CHO_LAT_TRANG_MS = 700;

/**
 * Ghép trình đọc với bộ đọc to: lấy chữ của trang đang hiện, đọc từng câu, tô
 * sáng đoạn đang đọc, hết trang thì tự lật sang trang sau rồi đọc tiếp.
 */
export function useDocTo({ dieuKhien, tocDo, voiceUri }: TuyChon) {
  const boDocRef = useRef<BoDocSach | null>(null);
  const elTheoCau = useRef<(HTMLElement | null)[]>([]);
  const vanBanTrangTruoc = useRef<string>("");

  const [trangThai, setTrangThai] = useState<TrangThaiTts>("dung");
  const [cauHienTai, setCauHienTai] = useState("");
  const [giong, setGiong] = useState<SpeechSynthesisVoice[]>([]);

  if (!boDocRef.current && typeof window !== "undefined") {
    boDocRef.current = new BoDocSach();
  }

  useEffect(() => {
    let huy = false;
    layDanhSachGiong().then((ds) => {
      if (!huy) setGiong(ds);
    });
    return () => {
      huy = true;
    };
  }, []);

  // Rời trang đọc mà vẫn còn tiếng nói là lỗi khó chịu nhất của Web Speech API:
  // giọng đọc chạy tiếp kể cả khi tab đã chuyển đi nơi khác.
  useEffect(() => {
    return () => {
      boDocRef.current?.dung();
    };
  }, []);

  const docTrangHienTai = useCallback(
    async (batBuocKhac = false) => {
      const bo = boDocRef.current;
      const dk = dieuKhien.current;
      if (!bo || !dk) return;

      const doan = await dk.layDoanHienThi();
      const vanBan = doan.map((d) => d.text).join(" ");

      // Lật trang mà chữ y hệt trang trước nghĩa là đã hết sách (hoặc trang
      // không lật được) — dừng lại thay vì đọc lặp vô tận.
      if (!vanBan || (batBuocKhac && vanBan === vanBanTrangTruoc.current)) {
        bo.dung();
        dk.toSang(null);
        return;
      }
      vanBanTrangTruoc.current = vanBan;

      const cau: string[] = [];
      const els: (HTMLElement | null)[] = [];
      for (const d of doan) {
        for (const c of tachCau(d.text)) {
          cau.push(c);
          els.push(d.el);
        }
      }
      elTheoCau.current = els;

      bo.docCacCau(cau, {
        rate: tocDo,
        voiceUri,
        onCau: (viTri, noiDung) => {
          setCauHienTai(noiDung);
          dk.toSang(elTheoCau.current[viTri] ?? null);
        },
        onTrangThai: (t) => setTrangThai(t.trangThai),
        onHetHangDoi: () => {
          dk.toSang(null);
          dk.trangSau();
          setTimeout(() => void docTrangHienTai(true), CHO_LAT_TRANG_MS);
        },
      });
    },
    [dieuKhien, tocDo, voiceUri],
  );

  const phat = useCallback(() => {
    vanBanTrangTruoc.current = "";
    void docTrangHienTai();
  }, [docTrangHienTai]);

  const dung = useCallback(() => {
    boDocRef.current?.dung();
    dieuKhien.current?.toSang(null);
    setCauHienTai("");
  }, [dieuKhien]);

  return {
    trangThai,
    cauHienTai,
    giong,
    coGiongViet: locGiongViet(giong).length > 0,
    phat,
    tamDung: useCallback(() => boDocRef.current?.tamDung(), []),
    tiepTuc: useCallback(() => boDocRef.current?.tiepTuc(), []),
    dung,
  };
}
