"use client";

import { useState } from "react";
import ScrollReveal from "./ScrollReveal";
import EditableText from "@/components/EditableText";
import EditableImage from "@/components/EditableImage";

const initialGalleryImages = [
  { src: "https://hifriends.vn/wp-content/uploads/2026/01/Artboard-1.jpg", alt: "Hi Friends Gaming" },
  { src: "https://hifriends.vn/wp-content/uploads/2026/01/Artboard-2.jpg", alt: "Hi Friends tổng 3 chi nhánh" },
  { src: "https://hifriends.vn/wp-content/uploads/2026/01/NVA05965.jpg", alt: "Hi Friends Gaming Song Hành" },
  { src: "https://hifriends.vn/wp-content/uploads/2025/03/hi-friends-to-hieu_002.jpg", alt: "Hi Friends Gaming Tô Hiệu" },
  { src: "https://hifriends.vn/wp-content/uploads/2025/03/hi-friends-hong-lac_009.jpg", alt: "Hi Friends Gaming Hồng Lạc" },
  { src: "https://hifriends.vn/wp-content/uploads/2026/01/NVB8543.jpg", alt: "Hi Friends Staff" },
  { src: "https://hifriends.vn/wp-content/uploads/2026/01/NVA05575.jpg", alt: "Hi Friends Event" },
  { src: "https://hifriends.vn/wp-content/uploads/2025/03/E-GAMING.png", alt: "Hi Friends E-Gaming" },
  { src: "https://hifriends.vn/wp-content/uploads/2025/03/GAMING-CENTER.png", alt: "Hi Friends Gaming Center" },
];

export default function LargeTextSection() {
  // Allow gallery to be state so EditableImage can update it
  const [galleryImages, setGalleryImages] = useState(initialGalleryImages);

  return (
    <section className="w-full bg-white">
      {/* Heading section — vertical label left, heading right */}
      <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16 pt-6 md:pt-10 lg:pt-12 pb-0">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 xl:gap-10">
          <div className="hidden lg:flex flex-col items-center flex-shrink-0 pt-1">
            <span
              className="label-small font-black"
              style={{ writingMode: "vertical-lr", transform: "rotate(180deg)", fontSize: "13px", letterSpacing: "0.35em" }}
            >
              VỀ CHÚNG TÔI
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex gap-2 lg:gap-0">
              <div className="lg:hidden flex flex-col flex-shrink-0 pt-1">
                <span
                  className="label-small font-black"
                  style={{ writingMode: "vertical-lr", transform: "rotate(180deg)", fontSize: "9px", letterSpacing: "0.2em" }}
                >
                  VỀ CHÚNG TÔI
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <ScrollReveal variant="scale" delay={120} duration={700}>
                  <h1
                    className="font-druk text-black font-black uppercase leading-[1.15] tracking-[-0.01em]"
                    style={{ fontSize: "clamp(1.6rem, 4.5vw, 60px)" }}
                  >
                    <EditableText
                      id="home_about_heading"
                      fallback="HIFRIENDS MANG ĐẾN TRẢI NGHIỆM ESPORT"
                      label="About Heading Line 1"
                    />
                    <br />
                    <EditableText
                      id="home_about_heading_2"
                      fallback="ĐÁNG TỰ HÀO – KHƠI NGUỒN CẢM HỨNG GIẢI TRÍ."
                      label="About Heading Line 2"
                    />
                  </h1>
                </ScrollReveal>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Gallery full-bleed - tràn 2 bên, chừa 1 tí bên trái */}
      <div className="mt-4 md:mt-6 w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw]">
        <div
          className="scroll-container pb-4 md:pb-6 pl-5 sm:pl-10 lg:pl-10 pr-5 sm:pr-10 lg:pr-10"
          onMouseDown={(e) => {
            const el = e.currentTarget;
            const startX = e.pageX - el.offsetLeft;
            const scrollLeft = el.scrollLeft;
            let isDragging = true;
            const onMove = (ev: MouseEvent) => {
              if (!isDragging) return;
              ev.preventDefault();
              const x = ev.pageX - el.offsetLeft;
              el.scrollLeft = scrollLeft - (x - startX);
            };
            const onUp = () => { isDragging = false; window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
            window.addEventListener('mousemove', onMove);
            window.addEventListener('mouseup', onUp);
          }}
        >
          <div className="flex gap-5" style={{ width: 'max-content' }}>
            {galleryImages.map((img, i) => (
              <ScrollReveal key={i} variant="scale" delay={i * 60} duration={500}>
                <div
                  className="relative flex-shrink-0 overflow-hidden bg-neutral-100 w-[380px] h-[480px] sm:w-[480px] sm:h-[580px] lg:w-[540px] lg:h-[680px]"
                  style={{ flex: "0 0 auto" }}
                >
                  <EditableImage
                    id={`home_gallery_${i}`}
                    fallback={img.src}
                    alt={img.alt}
                    className="absolute inset-0 w-full h-full"
                    fit="cover"
                    wrapperClassName="absolute inset-0"
                    label={`Gallery Image ${i + 1}`}
                  />
                </div>
              </ScrollReveal>
            ))}
            <div className="flex-shrink-0" style={{ width: "80px", height: "1px" }}></div>
          </div>
        </div>
      </div>
    </section>
  );
}
