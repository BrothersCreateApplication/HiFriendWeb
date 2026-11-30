"use client";

import ScrollReveal from "@/components/ScrollReveal";
import { MapPin, Phone, Mail, Globe } from "lucide-react";
import { useState } from "react";
import { submitLead } from "@/lib/leads-client";

type SendState = "idle" | "sending" | "sent";

export type LienHeContent = {
  heroTitle: string; heroText: string; introTitle: string; introText: string;
  address: string; phone: string; phoneDisplay: string; email: string; website: string;
};

// 26/11/2026: chữ đầu trang, đoạn giới thiệu, địa chỉ / điện thoại / email / website lấy từ trang admin
// (Trang > Liên hệ, Thông tin website). Trang page.tsx (máy chủ) đọc dữ liệu rồi truyền vào đây.
export default function LienHeView({ c }: { c: LienHeContent }) {
  let website = "";
  try {
    const url = new URL(c.website);
    if (url.protocol === "https:") website = c.website;
  } catch {
    // Bỏ qua link không hợp lệ từ dữ liệu cũ.
  }

  // 26/11/2026: 2 form trang Liên hệ gửi dữ liệu thật về server (trước đây không gửi đi đâu)
  const [msgState, setMsgState] = useState<SendState>("idle");
  const [msgError, setMsgError] = useState("");
  const handleMessage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (msgState === "sending") return;
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => ((fd.get(k) as string) || "").trim();
    const isGame = get("interest") === "game";
    setMsgState("sending");
    setMsgError("");
    const err = await submitLead({
      kind: isGame ? "booking" : "franchise",
      form: isGame ? "Gửi tin nhắn – Liên hệ (Chơi game)" : "Gửi tin nhắn – Liên hệ (Nhượng quyền)",
      name: get("name"),
      phone: get("phone"),
      email: get("email"),
      message: get("message"),
      website: get("website"),
    });
    if (err) {
      setMsgState("idle");
      setMsgError(err);
      return;
    }
    setMsgState("sent");
  };

  const [ctaState, setCtaState] = useState<SendState>("idle");
  const [ctaError, setCtaError] = useState("");
  const handleCta = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (ctaState === "sending") return;
    const fd = new FormData(e.currentTarget);
    const contact = ((fd.get("contact") as string) || "").trim();
    const isEmail = contact.includes("@");
    setCtaState("sending");
    setCtaError("");
    const err = await submitLead({
      kind: "franchise",
      form: "Đồng hành cùng nhà đầu tư (Liên hệ)",
      name: "(Khách chưa để tên)",
      phone: isEmail ? "" : contact,
      email: isEmail ? contact : "",
      website: ((fd.get("website") as string) || ""),
    });
    if (err) {
      setCtaState("idle");
      setCtaError(err);
      return;
    }
    setCtaState("sent");
  };

  return (
    <>
      {/* Hero */}
      <section className="w-full bg-white py-10 md:py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
          <div className="flex flex-col lg:flex-row gap-4 lg:gap-8 xl:gap-12">
            <div className="hidden lg:flex flex-col items-center flex-shrink-0 pt-5">
              <span className="label-small section-label-vertical">
                LIÊN HỆ
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <span className="lg:hidden label-small block mb-3">LIÊN HỆ</span>
              <ScrollReveal variant="scale" delay={120} duration={700}>
                <h1 className="font-druk text-black font-bold uppercase leading-[0.9]"
                  style={{ fontSize: "clamp(2rem, 4.5vw, 3.75rem)" }}>
                  {c.heroTitle}
                </h1>
              </ScrollReveal>
              <ScrollReveal variant="up" delay={300} duration={700}>
                <p className="font-suisse text-[17px] leading-[23.8px] text-black/60 mt-4 max-w-2xl">
                  {c.heroText}
                </p>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Info & Form */}
      <ScrollReveal>
        <section className="w-full bg-white py-8 md:py-12 lg:py-16 border-t border-neutral-100">
          <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
              {/* Left: Info */}
              <div>
                <h2 className="font-druk-wide text-[15px] md:text-[18px] text-black font-medium uppercase tracking-[0.02em]">
                  {c.introTitle}
                </h2>
                <p className="font-suisse text-[17px] leading-[23.8px] text-black/60 mt-4 max-w-lg">
                  {c.introText}
                </p>
                <div className="mt-8 space-y-5">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-neutral-100 flex items-center justify-center shrink-0">
                      <MapPin size={18} className="text-black" />
                    </div>
                    <div>
                      <h4 className="font-druk-wide text-[12px] tracking-[0.15em] text-black/50 uppercase">ĐỊA CHỈ</h4>
                      <p className="font-suisse text-[17px] leading-[23.8px] text-black mt-1">{c.address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-neutral-100 flex items-center justify-center shrink-0">
                      <Phone size={18} className="text-black" />
                    </div>
                    <div>
                      <h4 className="font-druk-wide text-[12px] tracking-[0.15em] text-black/50 uppercase">ĐIỆN THOẠI</h4>
                      <a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} className="font-suisse text-[17px] leading-[23.8px] text-black hover:text-black/60 transition-colors">{c.phoneDisplay}</a>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-neutral-100 flex items-center justify-center shrink-0">
                      <Mail size={18} className="text-black" />
                    </div>
                    <div>
                      <h4 className="font-druk-wide text-[12px] tracking-[0.15em] text-black/50 uppercase">EMAIL</h4>
                      <a href={`mailto:${c.email}`} className="font-suisse text-[17px] leading-[23.8px] text-black hover:text-black/60 transition-colors">{c.email}</a>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-neutral-100 flex items-center justify-center shrink-0">
                      <Globe size={18} className="text-black" />
                    </div>
                    <div>
                      <h4 className="font-druk-wide text-[12px] tracking-[0.15em] text-black/50 uppercase">WEBSITE</h4>
                      {website ? (
                        <a href={website} className="font-suisse text-[17px] leading-[23.8px] text-black hover:text-black/60 transition-colors">{website.replace(/^https?:\/\//, "").replace(/\/$/, "").replace(/^(?!www\.)/, "www.")}</a>
                      ) : <span className="font-suisse text-[17px] text-black/50">Chưa cập nhật</span>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Contact Form */}
              <div>
                <h3 className="font-druk-wide text-[18px] md:text-[22px] text-black font-medium uppercase tracking-[0.02em]">Gửi tin nhắn</h3>
                <p className="font-suisse text-[17px] leading-[23.8px] text-black/60 mt-2">Vui lòng để lại thông tin, Hi Friends sẽ liên hệ với bạn.</p>
                {msgState === "sent" ? (
                  <div role="status" className="mt-6 border border-neutral-300 p-6">
                    <p className="font-druk-wide text-[16px] uppercase text-[#22c55e]">Đã gửi tin nhắn!</p>
                    <p className="font-suisse text-[15px] text-black/70 mt-2">Hi Friends sẽ liên hệ với bạn trong thời gian sớm nhất.</p>
                    <button type="button" onClick={() => setMsgState("idle")} className="font-druk-wide mt-4 bg-black text-white text-[13px] tracking-[0.15em] px-6 py-3 hover:bg-[#23c3f3] transition-colors uppercase">Gửi tin khác</button>
                  </div>
                ) : (
                <form onSubmit={handleMessage} className="mt-6 space-y-5">
                  {/* 26/11/2026: chọn "Bạn quan tâm" để tin nhắn vào đúng kho data (Nhượng quyền / Đặt chỗ chơi game) */}
                  <fieldset>
                    <legend className="font-druk-wide text-[12px] tracking-[0.15em] text-black/50 uppercase block mb-1.5">BẠN QUAN TÂM *</legend>
                    <div className="flex flex-wrap gap-5 font-suisse text-[15px] text-black">
                      <label className="inline-flex items-center gap-2 cursor-pointer"><input type="radio" name="interest" value="game" required className="accent-black w-4 h-4" />Chơi game</label>
                      <label className="inline-flex items-center gap-2 cursor-pointer"><input type="radio" name="interest" value="franchise" required className="accent-black w-4 h-4" />Nhượng quyền</label>
                    </div>
                  </fieldset>
                  <div>
                    <label htmlFor="lh-name" className="font-druk-wide text-[12px] tracking-[0.15em] text-black/50 uppercase block mb-1.5">HỌ VÀ TÊN *</label>
                    <input id="lh-name" name="name" type="text" required className="w-full bg-white border border-neutral-300 px-4 py-2.5 text-sm text-black outline-none focus:border-black transition-colors duration-300 font-suisse" placeholder="Nguyễn Văn A" />
                  </div>
                  <div>
                    <label htmlFor="lh-email" className="font-druk-wide text-[12px] tracking-[0.15em] text-black/50 uppercase block mb-1.5">EMAIL</label>
                    <input id="lh-email" name="email" type="email" className="w-full bg-white border border-neutral-300 px-4 py-2.5 text-sm text-black outline-none focus:border-black transition-colors duration-300 font-suisse" placeholder="email@example.com" />
                  </div>
                  <div>
                    <label htmlFor="lh-phone" className="font-druk-wide text-[12px] tracking-[0.15em] text-black/50 uppercase block mb-1.5">SỐ ĐIỆN THOẠI *</label>
                    <input id="lh-phone" name="phone" type="tel" required className="w-full bg-white border border-neutral-300 px-4 py-2.5 text-sm text-black outline-none focus:border-black transition-colors duration-300 font-suisse" placeholder="0934.06.00.99" />
                  </div>
                  <div>
                    <label htmlFor="lh-msg" className="font-druk-wide text-[12px] tracking-[0.15em] text-black/50 uppercase block mb-1.5">LỜI NHẮN</label>
                    <textarea id="lh-msg" name="message" rows={4} className="w-full bg-white border border-neutral-300 px-4 py-2.5 text-sm text-black outline-none focus:border-black transition-colors duration-300 resize-none font-suisse" placeholder="Nội dung..." />
                  </div>
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                  {msgError && <p role="alert" className="font-suisse text-[14px] text-red-600">{msgError}</p>}
                  <button type="submit" disabled={msgState === "sending"} className="font-druk-wide w-full bg-[#23c3f3] text-white text-[16px] tracking-[0.15em] px-8 py-3 hover:bg-black transition-colors duration-200 uppercase disabled:opacity-60">
                    {msgState === "sending" ? "ĐANG GỬI..." : "GỬI TIN NHẮN"}
                  </button>
                </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* CTA */}
      <section className="w-full bg-white pb-12 md:pb-16 lg:pb-20">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
          <div className="bg-black p-8 md:p-12 lg:p-16 text-center">
            <h2 className="font-druk text-white font-bold uppercase leading-[0.9]"
              style={{ fontSize: "clamp(1.5rem, 3.5vw, 2.5rem)" }}>
              Đồng hành cùng nhà đầu tư
            </h2>
            <p className="font-suisse text-[17px] leading-[23.8px] text-white/60 mt-3 max-w-xl mx-auto">
              Vui lòng để lại Email hoặc Số điện thoại, Hi Friends có ưu đãi lớn dành tặng bạn
            </p>
            {ctaState === "sent" ? (
              <p role="status" className="font-suisse text-[16px] text-white mt-6">Cảm ơn bạn! Hi Friends sẽ liên hệ trong thời gian sớm nhất.</p>
            ) : (
            <form onSubmit={handleCta} className="mt-6 max-w-md mx-auto flex flex-col sm:flex-row gap-3">
              <label htmlFor="lh-cta" className="sr-only">Email hoặc Số điện thoại</label>
              <input id="lh-cta" name="contact" type="text" required placeholder="Email hoặc Số điện thoại"
                className="flex-1 bg-white/10 border border-white/30 px-4 py-3 text-sm text-white placeholder:text-white/50 outline-none focus:border-white transition-colors font-suisse" />
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <button type="submit" disabled={ctaState === "sending"}
                className="font-druk-wide bg-white text-black text-[16px] tracking-[0.15em] px-6 py-3 hover:bg-white/80 transition-all uppercase whitespace-nowrap disabled:opacity-60">
                {ctaState === "sending" ? "ĐANG GỬI..." : "GỬI NGAY"}
              </button>
            </form>
            )}
            {ctaError && <p role="alert" className="font-suisse text-[14px] text-[#ff8fc6] mt-3">{ctaError}</p>}
          </div>
        </div>
      </section>
    </>
  );
}

