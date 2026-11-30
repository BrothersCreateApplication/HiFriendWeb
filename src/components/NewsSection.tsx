"use client";

import ScrollReveal from "./ScrollReveal";
import { CYAN, PINK } from "@/components/BranchInfo";
import { Star } from "@/components/BranchFeature";

export default function NewsSection() {
  return (
    <section data-header-theme="dark" className="w-full bg-white">
      <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16 pt-10 md:pt-12 pb-2 md:pb-3 border-t border-black/5">
        {/* Heading — giống TRẢI NGHIỆM HI FRIENDS */}
        <ScrollReveal variant="up" delay={150} duration={700}>
          <div className="flex items-center gap-3 md:gap-4 mb-6 md:mb-8">
            <h3 className="hf-hl flex flex-wrap items-center gap-x-3 md:gap-x-4 gap-y-2 font-druk font-black uppercase text-white leading-none text-[20px] sm:text-[24px] md:text-[30px]">
              {/* Tiêu đề đồng bộ headline toàn web (20/11/2026) */}
              <Star color={CYAN} rot="rotate-[8deg]" />
              <span className="hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] -rotate-2" style={{ background: CYAN }}>Tin</span>
              <span className="hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] whitespace-nowrap rotate-3" style={{ background: PINK }}>tức</span>
            </h3>
          </div>
        </ScrollReveal>
      </div>

      {/* Top row: full-width horizontal image — tràn viền 2 bên */}
      <ScrollReveal variant="up" delay={100} duration={700}>
        <div className="relative w-full aspect-[21/9] md:aspect-[24/9] overflow-hidden bg-neutral-100 group cursor-pointer">
          <img
            src="/images/tinnoibat.png"
            alt="Tin nổi bật"
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
          {/* Mảng gradient đen từ dưới lên cho chữ "Tin nổi bật" nổi rõ (17/11/2026) */}
          <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 lg:p-8">
            <span className="font-druk-wide text-white text-xl md:text-3xl lg:text-4xl font-bold uppercase tracking-[0.02em] leading-[1.2]">
              TIN NỔI BẬT
            </span>
          </div>
        </div>
      </ScrollReveal>

      <div className="h-2 md:h-2 lg:h-3" />

      {/* Bottom row: full-bleed 2 images 50/50 */}
      <div className="flex flex-col md:flex-row gap-1 md:gap-3">
        {/* Left: Tin Cộng Đồng */}
        <ScrollReveal variant="up" delay={200} duration={700} className="flex-1">
          <div className="relative w-full aspect-[4/3] overflow-hidden bg-neutral-100 group cursor-pointer">
            <img
              src="/images/tincongdong.png"
              alt="Tin cộng đồng"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            {/* Gradient đen từ dưới lên giống "Tin nổi bật" (17/11/2026) */}
            <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 lg:p-8">
              <span className="font-druk-wide text-white text-lg md:text-2xl lg:text-3xl font-bold uppercase tracking-[0.02em] leading-[1.2]">
                TIN CỘNG ĐỒNG
              </span>
            </div>
          </div>
        </ScrollReveal>

        {/* Right: Sự Kiện & Giải Đấu */}
        <ScrollReveal variant="up" delay={300} duration={700} className="flex-1">
          <div className="relative w-full aspect-[4/3] overflow-hidden bg-neutral-100 group cursor-pointer">
            <img
              src="/images/sukienvagiaidau.png"
              alt="Sự kiện & Giải đấu"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            {/* Gradient đen từ dưới lên giống "Tin nổi bật" (17/11/2026) */}
            <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 lg:p-8">
              <span className="font-druk-wide text-white text-lg md:text-2xl lg:text-3xl font-bold uppercase tracking-[0.02em] leading-[1.2]">
                SỰ KIỆN & GIẢI ĐẤU
              </span>
            </div>
          </div>
        </ScrollReveal>
      </div>
      <div className="h-1" />
    </section>
  );
}
