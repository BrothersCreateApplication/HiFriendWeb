"use client";

import { useState } from "react";
import ScrollReveal from "./ScrollReveal";
import EditableText from "@/components/EditableText";
import EditableImage from "@/components/EditableImage";

const leaders = [
  {
    name: "NGUYỄN VĂN AN",
    role: "CEO & Founder",
    desc: "Sáng lập Hi Friends Gaming với tầm nhìn xây dựng hệ thống Gaming Center hàng đầu Việt Nam.",
    image: "https://hifriends.vn/wp-content/uploads/2026/01/NVB8543.jpg",
  },
  {
    name: "TRẦN THỊ BÌNH",
    role: "COO & Đồng sáng lập",
    desc: "Phụ trách vận hành hệ thống, chiến lược mở rộng nhượng quyền trên toàn quốc.",
    image: "https://hifriends.vn/wp-content/uploads/2026/01/NVA05575.jpg",
  },
  {
    name: "LÊ HOÀNG CƯỜNG",
    role: "CTO",
    desc: "Tiên phong ứng dụng công nghệ hiện đại vào hệ thống quản lý và trải nghiệm gaming.",
    image: "https://hifriends.vn/wp-content/uploads/2026/01/Artboard-2.jpg",
  },
  {
    name: "PHẠM MINH DŨNG",
    role: "CFO",
    desc: "Quản lý tài chính và chiến lược đầu tư, đảm bảo sự phát triển bền vững cho toàn hệ thống.",
    image: "https://hifriends.vn/wp-content/uploads/2025/03/E-GAMING.png",
  },
  {
    name: "VŨ THỊ EM",
    role: "CMO",
    desc: "Xây dựng thương hiệu và chiến lược marketing, kết nối cộng đồng game thủ Việt Nam.",
    image: "https://hifriends.vn/wp-content/uploads/2025/03/GAMING-CENTER.png",
  },
];

export default function OwnersSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section className="w-full bg-[#f5f5f5] py-8 md:py-12 lg:py-16 overflow-hidden">
      <ScrollReveal>
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
          <div className="flex flex-row-reverse md:flex-row gap-2 md:gap-8 xl:gap-10 items-center">

            {/* Left: Image */}
            <div className="w-[52%] md:w-1/2 flex items-center">
              <div className="relative w-full overflow-hidden bg-neutral-200 shadow-md" style={{ paddingBottom: "80%" }}>
                {leaders.map((person, i) => (
                  <div
                    key={person.name}
                    className={`absolute inset-0 w-full h-full transition-all duration-700 ease-out ${
                      activeIndex === i
                        ? "opacity-100 scale-100"
                        : "opacity-0 scale-105"
                    }`}
                  >
                    <EditableImage
                      id={`home_owner_img_${i}`}
                      fallback={person.image}
                      alt={person.name}
                      className="absolute inset-0 w-full h-full"
                      fit="cover"
                      wrapperClassName="absolute inset-0"
                      label={`Owner: ${person.name}`}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Names + Info */}
            <div className="w-[48%] md:w-1/2 flex items-start gap-3 md:gap-5">

              <div className="flex-1 min-w-0">
                {leaders.map((person, i) => (
                  <div key={person.name} className="group">
                    <div
                      className="cursor-pointer py-1.5 md:py-2"
                      onClick={() => setActiveIndex(i)}
                      onMouseEnter={() => setActiveIndex(i)}
                    >
                      <div className="flex items-center gap-3 md:gap-4">
                        {/* Red accent bar */}
                        <div
                          className={`w-[3px] md:w-[4px] h-0 md:h-8 rounded-full transition-all duration-500 ease-out ${
                            activeIndex === i ? "h-6 md:h-10 bg-[#ea3131]" : "h-0 bg-transparent group-hover:h-5 md:group-hover:h-8 group-hover:bg-black/20"
                          }`}
                        />
                        {/* Name */}
                        <h3
                          className={`font-druk font-bold uppercase leading-[1.1] transition-all duration-500 ease-out
                            text-[clamp(1.4rem,5.5vw,3.2rem)]
                            md:text-[clamp(1.8rem,4.5vw,3rem)] ${
                            activeIndex === i
                              ? "text-[#ea3131]"
                              : "text-black group-hover:translate-x-1"
                          }`}
                        >
                          <EditableText id={`home_owner_name_${i}`} fallback={person.name} label={`Owner ${i + 1} Name`} />
                        </h3>
                      </div>
                      {/* Role + Desc — show on hover */}
                      <div className="overflow-hidden max-h-0 group-hover:max-h-20 transition-all duration-500 ease-out pl-6 md:pl-8">
                        <div className="font-druk-wide text-[10px] md:text-[12px] text-[#ea3131] tracking-[0.12em] uppercase mt-0.5">
                          <EditableText id={`home_owner_role_${i}`} fallback={person.role} label={`Owner ${i + 1} Role`} />
                        </div>
                        <div className="font-body text-[11px] md:text-[13px] text-black/50 leading-[1.5] mt-0.5 max-w-[85%]">
                          <EditableText id={`home_owner_desc_${i}`} fallback={person.desc} label={`Owner ${i + 1} Description`} />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
