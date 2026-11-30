"use client";

import { useState } from "react";
import ScrollReveal from "./ScrollReveal";
import EditableText from "@/components/EditableText";
import EditableImage from "@/components/EditableImage";

const brands = [
  {
    title: "HI FRIENDS GAMING",
    desc: "Chuỗi trung tâm giải trí game với 4 chi nhánh tại TP.HCM. Hệ thống máy hiện đại, không gian giải trí sạch đẹp.",
    image: "https://hifriends.vn/wp-content/uploads/2026/01/NVA05965.jpg",
    link: "/he-thong-2f",
    linkText: "KHÁM PHÁ HỆ THỐNG",
  },
  {
    title: "HI FRIENDS ESPORTS",
    desc: "Đơn vị tổ chức giải đấu và sự kiện gaming chuyên nghiệp. Kết nối cộng đồng, nâng tầm Esports Việt Nam.",
    image: "https://hifriends.vn/wp-content/uploads/2025/03/hi-friends-to-hieu_002.jpg",
    link: "/du-an",
    linkText: "XEM DỰ ÁN",
  },
];

export default function BrandsSection() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  const currentHeroImage = openIndex !== -1
    ? brands[openIndex].image
    : "https://hifriends.vn/wp-content/uploads/2026/01/NVA05575.jpg";

  return (
    <section className="w-full bg-white pt-12 md:pt-14 lg:pt-20 pb-16 md:pb-20 lg:pb-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-5 md:px-8 lg:px-16">

        {/* Layout 1: Thương hiệu — Strict 60:40 flex-row trên mọi screen */}
        <div className="w-full flex flex-row flex-nowrap gap-2 sm:gap-6 lg:gap-16 xl:gap-20 items-stretch mb-6 md:mb-10">

          {/* LEFT COLUMN: Text — 60% cố định */}
          <div className="w-[60%] min-w-[60%] flex flex-col justify-center">
            <div className="flex items-start gap-1.5 sm:gap-6 lg:gap-8">

              {/* Khối chữ dọc */}
              <div className="flex flex-col items-center flex-shrink-0 pt-1 sm:pt-2 select-none">
                <span
                  className="font-druk-wide text-[10px] sm:text-[14px] md:text-[16px] text-black uppercase tracking-[0.15em] font-black whitespace-nowrap"
                  style={{
                    writingMode: "vertical-lr",
                    transform: "rotate(180deg)",
                  }}
                >
                  THƯƠNG HIỆU HF
                </span>
              </div>

              {/* Content Main */}
              <div className="flex-1 min-w-0 break-words">
                <ScrollReveal variant="up" delay={80} duration={600}>
                  <h2 className="font-druk-wide text-black font-black uppercase leading-[1.1] break-words"
                    style={{ fontSize: "clamp(0.875rem, 3.5vw, 56px)", letterSpacing: "-0.01em", transform: "scaleX(1.1)", transformOrigin: "left" }}>
                    <EditableText id="home_brands_heading_1" fallback="HI FRIENDS QUY TỤ" label="Brands Heading 1" />
                    {" "}
                    <EditableText id="home_brands_heading_2" fallback="CÁC THƯƠNG HIỆU" label="Brands Heading 2" />
                    <br />
                    <EditableText id="home_brands_heading_3" fallback="DÁM TẠO NÊN SỰ KHÁC BIỆT" label="Brands Heading 3" />
                    <br />
                    <EditableText id="home_brands_heading_4" fallback="TRONG LĨNH VỰC CỦA MÌNH." label="Brands Heading 4" />
                  </h2>
                </ScrollReveal>

                {/* Accordion */}
                <ScrollReveal variant="up" delay={200} duration={600}>
                  <div className="mt-3 lg:mt-10">
                    {brands.map((brand, i) => {
                      const isOpen = openIndex === i;
                      return (
                        <div key={brand.title} className="border-t border-black/15">
                          <button
                            onClick={() => toggleAccordion(i)}
                            className="group w-full flex items-center justify-between py-2 sm:py-5 cursor-pointer text-left"
                          >
                            <span className={`font-druk-wide text-[9px] sm:text-[14px] font-black uppercase tracking-[0.05em] leading-[1.2] transition-all duration-300 break-words ${isOpen ? 'text-[#ea3131]' : 'text-black group-hover:opacity-40'}`}>
                              <EditableText id={`home_brand_title_${i}`} fallback={brand.title} label={`Brand ${i + 1} Title`} />
                            </span>
                            <span className={`text-[10px] sm:text-[18px] flex-shrink-0 transition-all duration-300 ${isOpen ? 'text-[#ea3131] rotate-45' : 'text-black group-hover:opacity-40'}`}>
                              ↗
                            </span>
                          </button>

                          <div
                            className="overflow-hidden transition-all duration-500 ease-in-out"
                            style={{ maxHeight: isOpen ? '500px' : '0px' }}
                          >
                            <div className="pb-3 sm:pb-6">
                              <div className="font-suisse text-[10px] sm:text-[15px] leading-[14px] sm:leading-[24px] text-black/60 pr-1 break-words">
                                <EditableText id={`home_brand_desc_${i}`} fallback={brand.desc} label={`Brand ${i + 1} Description`} as="span" />
                              </div>
                              <a
                                href={brand.link}
                                className="font-druk-wide inline-block mt-1.5 sm:mt-2.5 text-[9px] sm:text-[13px] tracking-[0.12em] text-black uppercase border-b-2 border-black pb-0.5 transition-all duration-300 hover:text-[#ea3131] hover:border-[#ea3131]"
                              >
                                <EditableText id={`home_brand_linktext_${i}`} fallback={brand.linkText} label={`Brand ${i + 1} Link Text`} />
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div className="border-t border-black/15"></div>
                  </div>
                </ScrollReveal>
              </div>

            </div>
          </div>

          {/* RIGHT COLUMN: Image — 40% cố định */}
          <div className="w-[40%] min-w-[40%] flex-shrink-0 sm:sticky sm:top-[80px] self-stretch">
            <ScrollReveal variant="up" delay={300} duration={700} className="w-full h-full">
              <div className="relative w-full h-full min-h-[300px] sm:min-h-[400px] md:min-h-[500px] lg:min-h-[600px] overflow-hidden bg-neutral-100">
                <EditableImage
                  id="home_brands_hero_image"
                  fallback={currentHeroImage}
                  alt="Hi Friends Brands"
                  className="absolute inset-0 w-full h-full"
                  fit="cover"
                  wrapperClassName="absolute inset-0"
                  label="Brands Hero Image"
                />
              </div>
            </ScrollReveal>
          </div>

        </div>

      </div>
    </section>
  );
}
