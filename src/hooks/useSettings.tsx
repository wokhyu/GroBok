"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CAI_DAT_MAC_DINH, type Settings } from "@/lib/db";
import { kho } from "@/lib/repo";
import { apDungTheme } from "@/lib/theme";
import { napDuLieuMau } from "@/lib/seed";

interface GiaTriBoiCanh {
  caiDat: Settings;
  capNhat: (thayDoi: Partial<Settings>) => void;
  /** Đã đọc xong từ kho hay chưa. Trong lúc chưa nạp, `caiDat` là giá trị mặc
   * định — đừng áp vào trình đọc kẻo chữ nhảy cỡ một nhịp. */
  daNap: boolean;
}

const BoiCanh = createContext<GiaTriBoiCanh | null>(null);

/**
 * Cài đặt dùng chung cho cả ứng dụng.
 *
 * Trước đây mỗi component gọi `useSettings` tự giữ một bản state riêng, nên đổi
 * theme ở trang cài đặt thì trang thống kê đang mở không hề biết. Giờ chỉ có một
 * nguồn duy nhất, đặt ở layout gốc.
 *
 * Provider cũng là nơi áp theme và nạp dữ liệu mẫu, vì đây là component chắc
 * chắn được gắn đúng một lần cho mọi trang.
 */
export function BoiCanhCaiDat({ children }: { children: React.ReactNode }) {
  const [caiDat, setCaiDat] = useState<Settings>(CAI_DAT_MAC_DINH);
  const [daNap, setDaNap] = useState(false);

  useEffect(() => {
    let huy = false;
    kho.layCaiDat().then((s) => {
      if (huy) return;
      setCaiDat(s);
      setDaNap(true);
    });
    void napDuLieuMau();
    return () => {
      huy = true;
    };
  }, []);

  // Script chặn render trong `layout.tsx` đã áp theme từ localStorage trước khi
  // trang vẽ; effect này lo phần đồng bộ về sau, khi người dùng đổi theme hoặc
  // khi localStorage bị xoá mà IndexedDB vẫn còn.
  useEffect(() => {
    if (daNap) apDungTheme(caiDat.theme);
  }, [daNap, caiDat.theme]);

  const capNhat = useCallback((thayDoi: Partial<Settings>) => {
    setCaiDat((truoc) => {
      const moi = { ...truoc, ...thayDoi };
      void kho.luuCaiDat(moi);
      return moi;
    });
  }, []);

  const giaTri = useMemo(
    () => ({ caiDat, capNhat, daNap }),
    [caiDat, capNhat, daNap],
  );

  return <BoiCanh.Provider value={giaTri}>{children}</BoiCanh.Provider>;
}

export function useSettings(): GiaTriBoiCanh {
  const giaTri = useContext(BoiCanh);
  if (!giaTri) {
    throw new Error("useSettings phải nằm trong <BoiCanhCaiDat>");
  }
  return giaTri;
}
