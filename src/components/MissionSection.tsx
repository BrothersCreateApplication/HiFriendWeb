"use client";

import { useState } from "react";
import ScrollReveal from "./ScrollReveal";
import EditableText from "@/components/EditableText";
import EditableImage from "@/components/EditableImage";

const items = [
  {
    key: "vision",
    subtitle: "TẦM NHÌN",
    subEN: "VISION",
    description:
      "Trở thành hệ thống Gaming Center hàng đầu Việt Nam, nơi hội tụ đam mê và khát vọng của cộng đồng game thủ.",
    image: "https://hifriends.vn/wp-content/uploads/2026/01/NVA05965.jpg",
  },
  {
    key: "mission",
    subtitle: "SỨ MỆNH",
    subEN: "MISSION",
    description:
      "Mang đến trải nghiệm Esport đáng tự hào, khơi nguồn cảm hứng giải trí cho mọi game thủ Việt Nam.",
    image: "https://hifriends.vn/wp-content/uploads/2026/01/Artboard-1.jpg",
  },
  {
    key: "values",
    subtitle: "GIÁ TRỊ CỐT LÕI",
    subEN: "CORE VALUES",
    description:
      "Chuyên nghiệp - Đam mê - Trách nhiệm - Đổi mới - Cộng đồng. Đó là những giá trị cốt lõi làm nên thương hiệu Hi Friends.",
    image: "https://hifriends.vn/wp-content/uploads/2026/01/Artboard-2.jpg",
  },
];

export default function MissionSection() {
  const [active, setActive] = useState(0);
  const current = items[active];

  return (
    <section className="w-full bg-white py-12 md:py-16 lg:py-20">
      <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-10">

        {/* Tabs */}
        <ScrollReveal delay={120} duration={700}>
          <div className="flex gap-4 md:gap-6 mb-6 md:mb-8 pb-2 overflow-x-auto scrollbar-hide">
            {items.map((item, i) => (
              <button
                key={item.key}
                onClick={() => setActive(i)}
                className={`font-druk-wide uppercase whitespace-nowrap transition-all duration-300 pb-2 border-b-2 ${
                  active === i
                    ? "text-[#ea3131] border-[#ea3131]"
                    : "text-black/30 border-transparent hover:text-black/60"
                }`}
                style={{ fontSize: "clamp(14px, 1.8vw, 24px)" }}
              >
                <EditableText
                  id={`home_mission_tab_${i}`}
                  fallback={item.subtitle}
                  label={`Mission Tab ${i + 1}: ${item.subEN}`}
                />
              </button>
            ))}
          </div>
        </ScrollReveal>

        {/* Content */}
        <ScrollReveal delay={240} duration={700} variant="scale">
          <div className="flex flex-col md:flex-row items-start gap-4 md:gap-6 lg:gap-8">
            {/* Text */}
            <div className="flex-1 min-w-0 flex flex-col justify-center min-h-[180px] md:min-h-[200px]">
              <div
                className="font-druk-wide text-black font-black uppercase leading-[1.2] tracking-[0.02em]"
                style={{ fontSize: "clamp(1.2rem, 3.5vw, 48px)" }}
                key={`d-${active}`}
              >
                <EditableText
                  id={`home_mission_desc_${active}`}
                  fallback={current.description}
                  label={`Mission Description (${current.subEN})`}
                />
              </div>
            </div>

            {/* Image */}
            <div className="w-full md:w-[45%] lg:w-[40%] flex-shrink-0">
              <div className="relative aspect-square overflow-hidden bg-neutral-100 shadow-lg">
                <EditableImage
                  id={`home_mission_img_${active}`}
                  fallback={current.image}
                  alt={current.subtitle}
                  className="absolute inset-0 w-full h-full"
                  fit="cover"
                  wrapperClassName="absolute inset-0"
                  label={`Mission Image (${current.subEN})`}
                />
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
