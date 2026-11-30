"use client";

import ScrollReveal from "./ScrollReveal";
import { CYAN, PINK } from "@/components/BranchInfo";
import { Star } from "@/components/BranchFeature";

export default function ExperienceSection() {
  return (
    <section className="w-full bg-white">
      <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16 py-10 md:py-12 border-t border-black/5">
        <ScrollReveal variant="up" delay={150} duration={700}>
          <div className="flex items-center gap-3 md:gap-4">
            <h3 className="hf-hl flex flex-wrap items-center gap-x-3 md:gap-x-4 gap-y-2 font-druk font-black uppercase text-white leading-none text-[20px] sm:text-[24px] md:text-[30px]">
              {/* Tiêu đề đồng bộ headline toàn web (20/11/2026) */}
              <Star color={CYAN} rot="rotate-[8deg]" />
              <span className="hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] -rotate-2" style={{ background: CYAN }}>Trải nghiệm</span>
              <span className="hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] whitespace-nowrap rotate-3" style={{ background: PINK }}>Hi Friends</span>
            </h3>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
