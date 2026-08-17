import { tachCau } from "./vietnamese";

export type TrangThaiTts = "dung" | "dang-doc" | "tam-dung";

export interface TrangThaiPhat {
  trangThai: TrangThaiTts;
  /** Vị trí câu đang đọc trong hàng đợi, -1 nếu chưa đọc gì. */
  viTri: number;
  tongSoCau: number;
}

interface TuyChonPhat {
  voiceUri?: string;
  rate: number;
  /** Gọi mỗi khi bắt đầu đọc một câu, dùng để highlight câu đó trên trang. */
  onCau?: (viTri: number, cau: string) => void;
  /** Gọi khi đã đọc hết hàng đợi, dùng để tự lật sang trang sau. */
  onHetHangDoi?: () => void;
  onTrangThai?: (t: TrangThaiPhat) => void;
}

/**
 * Bọc Web Speech API cho việc đọc sách.
 *
 * Ba thứ phải xử lý mà API gốc không lo giúp:
 *  - Chrome cắt ngang utterance dài (khoảng 15 giây), nên văn bản luôn được
 *    chẻ thành từng câu ngắn và nối tiếp nhau qua onend.
 *  - Chrome còn có lỗi tự treo hàng đợi khi phát lâu; khắc phục bằng cách gọi
 *    pause/resume định kỳ.
 *  - Danh sách giọng nạp bất đồng bộ, lần gọi getVoices() đầu tiên trả mảng rỗng.
 */
export class BoDocSach {
  private hangDoi: string[] = [];
  private viTri = -1;
  private trangThai: TrangThaiTts = "dung";
  private tuyChon: TuyChonPhat = { rate: 1 };
  private nhipGiuSong: ReturnType<typeof setInterval> | null = null;
  /** Tăng mỗi lần dừng/đổi nội dung, để callback của utterance cũ bị bỏ qua. */
  private phienHienTai = 0;

  get khaDung(): boolean {
    return typeof window !== "undefined" && "speechSynthesis" in window;
  }

  /** Nạp văn bản mới, tự tách câu rồi đọc từ câu `batDauTu`. */
  doc(vanBan: string, tuyChon: TuyChonPhat, batDauTu = 0): void {
    this.docCacCau(tachCau(vanBan), tuyChon, batDauTu);
  }

  /**
   * Đọc một danh sách câu đã tách sẵn.
   *
   * Trình đọc dùng đường này để giữ được mối nối giữa câu và đoạn văn chứa nó,
   * nhờ vậy mới tô sáng được đúng đoạn đang đọc trên trang.
   */
  docCacCau(cau: string[], tuyChon: TuyChonPhat, batDauTu = 0): void {
    if (!this.khaDung) return;

    this.dung();
    this.tuyChon = tuyChon;
    this.hangDoi = cau;
    this.viTri = batDauTu;

    if (!this.hangDoi.length) {
      tuyChon.onHetHangDoi?.();
      return;
    }

    this.trangThai = "dang-doc";
    this.batNhipGiuSong();
    this.phatCauHienTai();
  }

  tamDung(): void {
    if (!this.khaDung || this.trangThai !== "dang-doc") return;
    window.speechSynthesis.pause();
    this.trangThai = "tam-dung";
    this.dungNhipGiuSong();
    this.baoTrangThai();
  }

  tiepTuc(): void {
    if (!this.khaDung || this.trangThai !== "tam-dung") return;
    window.speechSynthesis.resume();
    this.trangThai = "dang-doc";
    this.batNhipGiuSong();
    this.baoTrangThai();
  }

  dung(): void {
    if (!this.khaDung) return;
    this.phienHienTai++;
    window.speechSynthesis.cancel();
    this.trangThai = "dung";
    this.viTri = -1;
    this.dungNhipGiuSong();
    this.baoTrangThai();
  }

  /** Nhảy tới câu khác trong hàng đợi hiện tại. */
  nhayToi(viTri: number): void {
    if (!this.hangDoi.length) return;
    const moi = Math.max(0, Math.min(viTri, this.hangDoi.length - 1));
    this.phienHienTai++;
    window.speechSynthesis.cancel();
    this.viTri = moi;
    this.trangThai = "dang-doc";
    this.batNhipGiuSong();
    this.phatCauHienTai();
  }

  private phatCauHienTai(): void {
    if (this.viTri >= this.hangDoi.length) {
      this.trangThai = "dung";
      this.dungNhipGiuSong();
      this.baoTrangThai();
      this.tuyChon.onHetHangDoi?.();
      return;
    }

    const phien = this.phienHienTai;
    const cau = this.hangDoi[this.viTri];
    const u = new SpeechSynthesisUtterance(cau);

    const giong = this.timGiong(this.tuyChon.voiceUri);
    if (giong) u.voice = giong;
    u.lang = giong?.lang ?? "vi-VN";
    u.rate = this.tuyChon.rate;

    u.onend = () => {
      if (phien !== this.phienHienTai) return;
      this.viTri++;
      this.phatCauHienTai();
    };

    u.onerror = (e) => {
      if (phien !== this.phienHienTai) return;
      // "interrupted" và "canceled" là hệ quả bình thường của cancel(), bỏ qua.
      if (e.error === "interrupted" || e.error === "canceled") return;
      this.viTri++;
      this.phatCauHienTai();
    };

    this.tuyChon.onCau?.(this.viTri, cau);
    this.baoTrangThai();
    window.speechSynthesis.speak(u);
  }

  private timGiong(uri?: string): SpeechSynthesisVoice | undefined {
    const ds = window.speechSynthesis.getVoices();
    if (uri) {
      const khop = ds.find((v) => v.voiceURI === uri);
      if (khop) return khop;
    }
    return ds.find((v) => v.lang.toLowerCase().startsWith("vi"));
  }

  /**
   * Chrome tự treo hàng đợi nếu phát liên tục quá lâu. Gọi pause() rồi resume()
   * mỗi 10 giây làm hàng đợi chạy tiếp. Trình duyệt khác không bị nhưng thao tác
   * này vô hại với chúng.
   */
  private batNhipGiuSong(): void {
    this.dungNhipGiuSong();
    this.nhipGiuSong = setInterval(() => {
      if (this.trangThai !== "dang-doc") return;
      window.speechSynthesis.pause();
      window.speechSynthesis.resume();
    }, 10_000);
  }

  private dungNhipGiuSong(): void {
    if (this.nhipGiuSong) {
      clearInterval(this.nhipGiuSong);
      this.nhipGiuSong = null;
    }
  }

  private baoTrangThai(): void {
    this.tuyChon.onTrangThai?.({
      trangThai: this.trangThai,
      viTri: this.viTri,
      tongSoCau: this.hangDoi.length,
    });
  }
}

/**
 * Lấy danh sách giọng đọc, chờ sự kiện `voiceschanged` vì lần gọi getVoices()
 * đầu tiên gần như luôn trả về mảng rỗng.
 */
export function layDanhSachGiong(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve([]);
      return;
    }

    const ds = window.speechSynthesis.getVoices();
    if (ds.length) {
      resolve(ds);
      return;
    }

    let xong = false;
    const khiCo = () => {
      if (xong) return;
      xong = true;
      window.speechSynthesis.removeEventListener("voiceschanged", khiCo);
      resolve(window.speechSynthesis.getVoices());
    };

    window.speechSynthesis.addEventListener("voiceschanged", khiCo);
    // Một số trình duyệt không bao giờ bắn sự kiện; đừng chờ mãi.
    setTimeout(khiCo, 2000);
  });
}

/** Lọc ra các giọng tiếng Việt trong danh sách. */
export function locGiongViet(
  ds: SpeechSynthesisVoice[],
): SpeechSynthesisVoice[] {
  return ds.filter((v) => v.lang.toLowerCase().startsWith("vi"));
}
