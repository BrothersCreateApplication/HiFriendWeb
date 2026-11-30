"use client";
// Thông báo trên web (26/11/2026): thanh trên cùng (xoay vòng nếu nhiều tin) + popup ưu đãi (hiện 1 lần / khách / thông báo).
// Nội dung, lịch bật/tắt sửa ở trang admin > Thông báo. Lịch được xét theo giờ Việt Nam ngay trên trình duyệt.
import { useEffect, useRef, useState } from "react";
import { isNoticeLive, type Notice } from "@/lib/site-types";

const TONE: Record<Notice["tone"], string> = {
  pink: "bg-[#e92a90] text-white",
  cyan: "bg-[#23c3f3] text-[#00222f]",
  black: "bg-black text-white",
};

export default function NoticeBar({ notices }: { notices: Notice[] }) {
  const [now, setNow] = useState<Date | null>(null);
  const [idx, setIdx] = useState(0);
  const [closedBar, setClosedBar] = useState(false);
  const [popup, setPopup] = useState<Notice | null>(null);

  useEffect(() => {
    const t0 = setTimeout(() => setNow(new Date()), 0);
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => { clearTimeout(t0); clearInterval(t); };
  }, []);

  const bar = now ? notices.filter((n) => n.place === "bar" && isNoticeLive(n, now)) : [];
  useEffect(() => {
    if (bar.length < 2) return;
    const t = setInterval(() => setIdx((i) => i + 1), 6000);
    return () => clearInterval(t);
  }, [bar.length]);

  useEffect(() => {
    if (!now) return;
    const p = notices.find((n) => n.place === "popup" && isNoticeLive(n, now));
    if (!p) return;
    try {
      if (localStorage.getItem(`hf_popup_${p.id}`)) return;
    } catch {
      /* bỏ qua */
    }
    const t = setTimeout(() => setPopup(p), 1500);
    return () => clearTimeout(t);
  }, [now, notices]);

  const closePopup = () => {
    if (popup) {
      try { localStorage.setItem(`hf_popup_${popup.id}`, "1"); } catch { /* bỏ qua */ }
    }
    setPopup(null);
  };

  const cur = bar.length ? bar[idx % bar.length] : null;
  const showBar = !!cur && !closedBar;

  // Thanh cố định trên cùng: đẩy nội dung trang + header xuống đúng bằng chiều cao thanh
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const h = showBar && barRef.current ? barRef.current.offsetHeight : 0;
      root.style.setProperty("--hf-notice-h", `${h}px`);
      document.body.style.paddingTop = h ? `${h}px` : "";
    };
    apply();
    window.addEventListener("resize", apply);
    return () => {
      window.removeEventListener("resize", apply);
      root.style.setProperty("--hf-notice-h", "0px");
      document.body.style.paddingTop = "";
    };
  }, [showBar, idx]);

  return (
    <>
      {cur && !closedBar && (
        <div ref={barRef} role="region" aria-label="Thông báo" className={`fixed top-0 left-0 right-0 z-[70] w-full text-center text-[13px] md:text-[14px] font-semibold px-10 py-2 ${TONE[cur.tone]}`}>
          <span>{cur.text}</span>
          {cur.href && (
            <a href={cur.href} className="ml-2 underline underline-offset-2 font-bold">{cur.linkLabel || "Xem ngay"}</a>
          )}
          <button type="button" onClick={() => setClosedBar(true)} aria-label="Đóng thông báo" className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 leading-none text-[18px] opacity-80 hover:opacity-100">×</button>
        </div>
      )}
      {popup && (
        <div className="fixed inset-0 z-[200] bg-black/60 flex items-center justify-center p-4" onClick={closePopup}>
          <div role="dialog" aria-modal="true" aria-label="Thông báo" className="relative bg-white max-w-[460px] w-full" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={closePopup} aria-label="Đóng" className="absolute right-2 top-2 w-9 h-9 bg-black/70 text-white text-[20px] leading-none z-10">×</button>
            {popup.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={popup.image} alt="" className="w-full h-auto block" />
            )}
            <div className="p-5 flex flex-col gap-3">
              <p className="font-suisse text-[16px] text-black font-semibold">{popup.text}</p>
              {popup.href && (
                <a href={popup.href} onClick={closePopup} className={`self-start px-5 py-2.5 font-druk-wide text-[13px] uppercase tracking-[0.08em] ${TONE[popup.tone]}`}>
                  {popup.linkLabel || "Xem ngay"}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
