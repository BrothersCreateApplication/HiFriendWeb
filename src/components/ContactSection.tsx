"use client";

import { useEffect, useRef, useState } from "react";
import type React from "react";
import ScrollReveal from "./ScrollReveal";
import { CYAN, PINK } from "@/components/BranchInfo";
import { Star } from "@/components/BranchFeature";
import { SIGN_STROKES } from "@/data/signatureStrokes";
import SuccessMark from "@/components/SuccessMark";
import { submitLead } from "@/lib/leads-client";

export default function ContactSection() {
  // Logo mark + chữ ký "Hifriends": mỗi lần cuộn tới, logo bật lên rồi chữ ký "ký" dần lên logo.
  // Cuộn ra khỏi hẳn thì reset, cuộn lại tới là ký lại từ đầu.
  const logoRef = useRef<HTMLDivElement>(null);
  const [signOn, setSignOn] = useState(false);
  // 20/11/2026: form đăng ký tư vấn — gửi xong hiện khung "Đăng ký thành công!" (dấu tích xanh lá + pháo giấy)
  const [sent, setSent] = useState(false);
  const [lead, setLead] = useState({ name: "", phone: "", email: "", model: "", message: "" });
  const field = (k: keyof typeof lead) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setLead((p) => ({ ...p, [k]: e.target.value }));
  // 26/11/2026: form "Liên hệ nhượng quyền" trang chủ lưu vào kho "Data nhượng quyền" trên server
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const MODEL_LABEL: Record<string, string> = { franchise: "Nhượng quyền Gaming Center", egaming: "E-Gaming", partner: "Hợp tác đầu tư", other: "Khác" };
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!lead.name.trim() || !lead.phone.trim() || sending) return;
    setSending(true);
    setSendError("");
    const err = await submitLead({
      kind: "franchise",
      form: "Đăng ký tư vấn (trang chủ)",
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      model: MODEL_LABEL[lead.model] || lead.model,
      message: lead.message,
      website: (new FormData(e.currentTarget).get("website") as string) || "",
    });
    setSending(false);
    if (err) return setSendError(err);
    setSent(true);
  };
  useEffect(() => {
    const el = logoRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.intersectionRatio >= 0.45) setSignOn(true);
          else if (!e.isIntersecting) setSignOn(false);
        }
      },
      { threshold: [0, 0.45] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="w-full bg-white">
      {/* Heading */}
      <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16 pt-10 md:pt-12">
        <ScrollReveal variant="up" delay={150} duration={700}>
          {/* Tiêu đề căn giữa, đồng bộ khối Đối tác chiến lược (20/11/2026) */}
          <h3 className="hf-hl flex flex-wrap justify-center items-center gap-x-3 md:gap-x-4 gap-y-2 mb-8 md:mb-10 font-druk font-black uppercase text-white leading-none text-[20px] sm:text-[24px] md:text-[30px]">
            <Star color={CYAN} rot="rotate-[8deg]" />
            <span className="hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] -rotate-1 top-[-0.2em]" style={{ background: CYAN }}>Liên hệ</span>
            <span className="hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] whitespace-nowrap -rotate-3 top-[0.1em]" style={{ background: PINK }}>Nhượng quyền</span>
            <Star color={PINK} rot="-rotate-[12deg]" />
          </h3>
        </ScrollReveal>
      </div>

      {/* Content */}
      <ScrollReveal variant="up" delay={200} duration={700}>
        <div className="w-full bg-white pb-12 md:pb-16">
          <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
            <div className="flex flex-col md:flex-row gap-8 md:gap-10 lg:gap-14">
              {/* Left: Logo */}
              <div className="w-full md:w-1/2 flex items-center justify-center p-0">
                <style>{`
                  /* Chữ ký "Hifriends" vẽ theo từng nét bút */
                  .hf-sign-stroke{stroke-dasharray:1 1;stroke-dashoffset:1}
                  .hf-sign-box.is-on .hf-sign-stroke{animation-name:hfSignStroke;animation-timing-function:linear;animation-fill-mode:forwards}
                  @keyframes hfSignStroke{to{stroke-dashoffset:0}}
                  @media (prefers-reduced-motion: reduce) and (max-width: 0px){
                    .hf-sign-stroke{stroke-dashoffset:0}.hf-sign-box.is-on .hf-sign-stroke{animation:none}
                  }
                `}</style>
                <div
                  ref={logoRef}
                  role="img"
                  aria-label="Logo Hi Friends kèm chữ ký Hifriends"
                  className={`hf-sign-box relative w-full max-w-[500px] md:max-w-[600px] select-none ${signOn ? "is-on" : ""}`}
                  style={{ aspectRatio: "1600 / 877" }}
                >
                  {/* Logo mark EF: hiện sẵn, không có hiệu ứng xuất hiện */}
                  <img src="/images/lienhe-logo-mark.png" alt="" width={1600} height={877} className="absolute inset-0 w-full h-full object-contain" />
                  <svg viewBox="0 0 1600 877" className="absolute inset-0 w-full h-full" aria-hidden="true">
                    {/* Nét bút vẽ dần theo đường chữ ký (vector, mượt, không lộ vạch ở chỗ các nét cắt nhau) */}
                    <g className="hf-sign-pen" fill="none" stroke="#151515" strokeLinecap="round" strokeLinejoin="round">
                      {SIGN_STROKES.map((st, i) => (
                        <path
                          key={i}
                          d={st.d}
                          strokeWidth={st.w}
                          pathLength={1}
                          className="hf-sign-stroke"
                          style={{ animationDelay: `${st.delay}s`, animationDuration: `${st.dur}s` }}
                        />
                      ))}
                    </g>
                  </svg>
                </div>
              </div>

              {/* Right: Form */}
              <div className="w-full md:w-1/2 flex flex-col justify-center">
                <div className="rounded-none">{/* 20/11/2026: thử bỏ nền xám (bản cũ: bg-[#fafafa] p-6 md:p-8) */}
                  {sent ? (
                    <div className="py-6 text-center" role="status">
                      <SuccessMark />
                      <p className="hf-ok-up font-druk font-black uppercase text-[20px] text-[#22c55e]" style={{ animationDelay: "0.45s" }}>Đăng ký thành công!</p>
                      <p className="hf-ok-up font-suisse text-[15px] text-black/70 mt-2" style={{ animationDelay: "0.55s" }}>Hi Friends sẽ liên hệ với {lead.name} qua số {lead.phone} trong vòng 24 giờ.</p>
                      <button
                        type="button"
                        onClick={() => { setSent(false); setLead({ name: "", phone: "", email: "", model: "", message: "" }); }}
                        className="mt-5 inline-flex items-center justify-center rounded-none bg-black text-white px-5 py-3 font-druk-wide text-[12px] md:text-[13px] font-bold uppercase tracking-[0.08em] transition-colors duration-200 hover:bg-[#23c3f3]"
                      >
                        Đăng ký lại
                      </button>
                    </div>
                  ) : (
                  <>
                  <h4 className="font-druk-wide text-sm md:text-base font-bold uppercase tracking-[0.08em] mb-4">
                    ĐĂNG KÝ TƯ VẤN
                  </h4>
                  <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
                    <input
                      type="text"
                      placeholder="Họ tên"
                      required
                      value={lead.name}
                      onChange={field("name")}
                      className="w-full px-4 py-3 bg-white border border-black/10 rounded-none font-body text-sm text-black placeholder:text-black/30 focus:outline-none focus:border-black/30 transition-colors"
                    />
                    <input
                      type="tel"
                      placeholder="Số điện thoại"
                      required
                      value={lead.phone}
                      onChange={field("phone")}
                      className="w-full px-4 py-3 bg-white border border-black/10 rounded-none font-body text-sm text-black placeholder:text-black/30 focus:outline-none focus:border-black/30 transition-colors"
                    />
                    <input
                      type="email"
                      placeholder="HF@sample.com"
                      value={lead.email}
                      onChange={field("email")}
                      className="w-full px-4 py-3 bg-white border border-black/10 rounded-none font-body text-sm text-black placeholder:text-black/30 focus:outline-none focus:border-black/30 transition-colors"
                    />
                    <select
                      className="w-full px-4 py-3 bg-white border border-black/10 rounded-none font-body text-sm text-black focus:outline-none focus:border-black/30 transition-colors appearance-none"
                      value={lead.model}
                      onChange={field("model")}
                    >
                      <option value="" disabled>Mô hình</option>
                      <option value="franchise">Nhượng quyền Gaming Center</option>
                      <option value="egaming">E-Gaming</option>
                      <option value="partner">Hợp tác đầu tư</option>
                      <option value="other">Khác</option>
                    </select>
                    <textarea
                      placeholder="Nội dung tin nhắn"
                      value={lead.message}
                      onChange={field("message")}
                      rows={4}
                      className="w-full px-4 py-3 bg-white border border-black/10 rounded-none font-body text-sm text-black placeholder:text-black/30 focus:outline-none focus:border-black/30 transition-colors resize-none"
                    />
                    {/* Bỏ vạch hồng; nút hiệu ứng đơn giản như trang Hệ thống HF: bo góc, nền đen, rê chuột đổi xanh (17/11/2026) */}
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                    {sendError && <p role="alert" className="font-body text-[13px] text-red-600">{sendError}</p>}
                    <button
                      type="submit"
                      disabled={sending}
                      className="disabled:opacity-60 w-full rounded-none bg-[#23c3f3] text-white font-druk-wide text-sm font-bold uppercase tracking-[0.1em] py-3 transition-colors duration-200 hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#23c3f3]"
                    >
                      {sending ? "ĐANG GỬI..." : "XÁC NHẬN"}
                    </button>
                  </form>
                  </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
