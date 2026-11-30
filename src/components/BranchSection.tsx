"use client";

import { useState, useEffect, useRef } from "react";
import { MapPin, Phone, ArrowUpRight } from "lucide-react";
import AddressIcon from "@/components/AddressIcon";
import ScrollReveal from "./ScrollReveal";
import { CYAN, PINK } from "@/components/BranchInfo";
import { Star } from "@/components/BranchFeature";

/* ------------------------------------------------------------------ */
/*  Branch data                                                        */
/* ------------------------------------------------------------------ */

interface Branch {
  id: string;
  shortName: string;
  fullName: string;
  address: string;
  area: string;
  machines: string;
  signature: string;
  mapUrl: string;
  hotline: string;
  detailSlug: string;
  dir: string;
}

const IMG_BASE = "/huongdan";

const branches: Branch[] = [
  {
    id: "song-hanh",
    shortName: "HF SONG HÀNH",
    fullName: "HI FRIENDS SONG HÀNH",
    address: "81-83 Song Hành, phường Bình Phú, TP.HCM",
    area: "400m²",
    machines: "70+",
    signature: "Streambox, Couple private",
    mapUrl: "https://maps.google.com/?q=81-83+Song+Hành,+Bình+Phú,+TP.HCM",
    hotline: "0934.06.00.99",
    detailSlug: "song-hanh",
    dir: "song-hanh",
  },
  {
    id: "to-hieu",
    shortName: "HF TÔ HIỆU",
    fullName: "HI FRIENDS TÔ HIỆU",
    address: "104 Tô Hiệu, P. Phú Thạnh, TP.HCM",
    area: "400m²",
    machines: "90+",
    signature: "Bootcamp, Streambox",
    mapUrl: "https://maps.google.com/?q=104+Tô+Hiệu,+Phú+Thạnh,+TP.HCM",
    hotline: "0934.06.00.99",
    detailSlug: "to-hieu",
    dir: "to-hieu",
  },
  {
    id: "hong-lac",
    shortName: "HF HỒNG LẠC",
    fullName: "HI FRIENDS HỒNG LẠC",
    address: "153 Hồng Lạc, P. Bảy Hiền, Tp. Hồ Chí Minh",
    area: "300m²",
    machines: "60+",
    signature: "Dual Private",
    mapUrl: "https://maps.google.com/?q=153+Hồng+Lạc,+Bảy+Hiền,+TP.HCM",
    hotline: "0934.06.00.99",
    detailSlug: "hong-lac",
    dir: "hong-lac",
  },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function BranchSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [headingFixed, setHeadingFixed] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const branch = branches[activeIndex];

  const imgSrc = (name: string, file: string) =>
    `${IMG_BASE}/${name}/${file}`;

  /* ------------------------------------------------ */
  /*  Fixed heading khi trong section                  */
  /*  + smooth push header out                        */
  /* ------------------------------------------------ */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const handleScroll = () => {
      const rect = section.getBoundingClientRect();
      // 20/11/2026: thanh menu trang chủ luôn hiện, thanh chi nhánh dính ngay bên dưới thanh menu
      // 20/11/2026: tắt hiệu ứng dính — thanh "Hệ thống chi nhánh" cuộn đi bình thường như các mục khác
      const inside = false && rect.top <= 0;
      setHeadingFixed(inside);
      document.body.classList.toggle("branch-active", inside);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.body.classList.remove("branch-active");
    };
  }, []);

  return (
    <>
    <style>{`
      /* Chuyển ảnh chi nhánh: hoà ảnh (crossfade) + zoom nhẹ, ảnh cũ mờ dần trong khi ảnh mới hiện lên */
      .branch-slide{opacity:0;transform:scale(1.06);
        transition:opacity 0.9s cubic-bezier(0.4,0,0.2,1),transform 1.6s cubic-bezier(0.16,1,0.3,1);will-change:opacity,transform}
      .branch-slide.is-active{opacity:1;transform:scale(1)}
      /* Thông tin chi nhánh: trượt lên + rõ dần mỗi lần đổi */
      @keyframes branchInfoIn{from{opacity:0;transform:translateY(14px);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}
      .branch-info-in{animation:branchInfoIn 0.6s cubic-bezier(0.16,1,0.3,1) both}
      @media (prefers-reduced-motion: reduce) and (max-width: 0px){.branch-slide{transition:opacity 0.3s linear;transform:none}.branch-info-in{animation:none}}
      /* Tab chi nhánh: hiệu ứng khi bấm (On-Click / Active / Pressed) */
      @keyframes branchTabPop{0%{transform:scale(0.92)}55%{transform:scale(1.08)}100%{transform:scale(1)}}
      .branch-tab.is-active .branch-tab-label{animation:branchTabPop 0.35s cubic-bezier(0.34,1.56,0.64,1)}
      .branch-tab-bar{position:absolute;left:50%;bottom:0;height:3px;width:0;transform:translateX(-50%);
        background:linear-gradient(90deg,#e92a90 0 50%,#23c3f3 50% 100%);
        transition:width 0.35s cubic-bezier(0.4,0,0.2,1)}
      .branch-tab.is-active .branch-tab-bar{width:100%}
      .branch-tab:not(.is-active):hover .branch-tab-bar{width:40%;opacity:0.45}
      .branch-tab:active .branch-tab-bar{height:4px}
    `}</style>
    <section ref={sectionRef} className="w-full bg-white md:h-[100svh] md:flex md:flex-col">
      {/* Heading placeholder — giữ chỗ khi fixed */}
      <div className={`${headingFixed ? "h-[96px] lg:h-[112px]" : "h-0"} transition-none flex-shrink-0`} />

      {/* ============ FIXED HEADING — đẩy header, ở lại suốt section ============ */}
      <div
        className={`${
          headingFixed
            ? "fixed top-[72px] lg:top-[80px] z-40"
            : "relative"
        } w-full bg-white border-b border-black/10 min-h-[96px] lg:min-h-[112px] py-4 flex items-center flex-shrink-0 transition-none`}
      >
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16 w-full">
          <div className="flex flex-col lg:flex-row lg:items-center gap-2 lg:gap-8">
            <div className="flex items-center gap-3 md:gap-4 flex-shrink-0">
              {/* Tiêu đề đồng bộ headline toàn web (20/11/2026): sao xanh + khung xanh + khung hồng */}
              <h2 className="hf-hl flex items-center gap-x-2.5 md:gap-x-3 font-druk font-black uppercase text-white leading-none whitespace-nowrap text-[17px] sm:text-[20px] lg:text-[24px]">
                <Star color={CYAN} rot="rotate-[8deg]" />
                <span className="hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] -rotate-2" style={{ background: CYAN }}>Hệ thống</span>
                <span className="hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] rotate-3" style={{ background: PINK }}>Chi nhánh</span>
              </h2>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex w-full gap-3 md:gap-4 lg:ml-6">
                {branches.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-pressed={i === activeIndex}
                    onClick={() => setActiveIndex(i)}
                    className={`
                      branch-tab relative flex-1 text-left md:text-center text-sm md:text-base lg:text-lg tracking-[0.06em] uppercase font-black
                      transition-all duration-200 ease-out pb-0.5 whitespace-nowrap select-none
                      active:scale-[0.94] active:translate-y-[1px]
                      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#23c3f3]/60 focus-visible:ring-offset-2
                      ${i === activeIndex ? "is-active text-[#e92a90] font-black" : "text-[#23c3f3]/50 hover:text-[#23c3f3] hover:-translate-y-[1px]"}
                    `}
                  >
                    {/* Khung bọc đúng bằng chữ, để gạch chân dài bằng tên chi nhánh */}
                    <span className="branch-tab-wrap relative inline-block pb-1.5">
                      {/* key đổi theo activeIndex để hiệu ứng "nảy" chạy lại mỗi lần bấm */}
                      <span key={i === activeIndex ? `on-${activeIndex}` : "off"} className="branch-tab-label inline-block">
                        {b.shortName}
                      </span>
                      {/* Gạch chân hồng/xanh: chạy ra từ giữa khi tab được chọn */}
                      <span aria-hidden="true" className="branch-tab-bar" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- BRANCH IMAGE (full width, bóp hẹp chiều cao) --- */}
      <div className="w-full mb-5 md:mb-6 md:flex-1 md:min-h-0">
        {/* Cả 3 ảnh nằm chồng lên nhau, chỉ đổi độ mờ nên chuyển cảnh không bị chớp trắng */}
        {/* Section cao đúng 1 màn hình (máy tính/tablet): ảnh tự co giãn lấp phần còn lại sau tiêu đề và khối thông tin (17/11/2026) */}
        <div className="relative w-full aspect-[16/9] md:aspect-auto md:h-full overflow-hidden bg-black">
          {branches.map((b, i) => (
            <img
              key={b.id}
              src={imgSrc(b.dir, "1.jpg")}
              alt={i === activeIndex ? b.fullName : ""}
              aria-hidden={i !== activeIndex}
              className={`branch-slide absolute inset-0 w-full h-full object-cover ${i === activeIndex ? "is-active" : ""}`}
              loading="eager"
            />
          ))}
        </div>
      </div>
      <div className="max-w-7xl w-full mx-auto px-5 md:px-8 lg:px-16 pb-6 md:pb-8 md:flex-shrink-0">

        {/* --- BRANCH CONTENT (INFO) — canh trái như trong PDF --- */}
          <ScrollReveal variant="up" delay={200} duration={700}>
            <div className="-ml-8 md:-ml-12 lg:-ml-16">
              {/* Branch name — to hơn nữa */}
              <h3
                key={`name-${branch.id}`}
                className="branch-info-in font-druk text-black font-black uppercase leading-[1.05] mb-1"
                style={{ fontSize: "clamp(2.2rem, 5.5vw, 3.8rem)" }}
              >
                {branch.fullName}
              </h3>

              {/* Address + Specs — flex, trái + phải */}
              <div key={`info-${branch.id}`} className="branch-info-in relative mb-3" style={{ animationDelay: "0.08s" }}>
                <div className="flex items-start gap-2.5 max-w-[60%]">
                  {/* Icon địa chỉ thương hiệu HF (17/11/2026) */}
                  <AddressIcon className="w-4 h-4 md:w-5 md:h-5 text-black mt-0.5 flex-shrink-0" />
                  <span className="font-body text-black/80 text-sm md:text-base leading-relaxed font-bold">
                    {branch.address}
                  </span>
                </div>

                {/* Specs — absolute, ko ảnh hưởng bố cục */}
                <div className="flex flex-col gap-1.5 md:gap-2 items-end absolute right-2 md:right-4" style={{ top: "-18px" }}>
                  <div className="flex items-center gap-1.5 w-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-black flex-shrink-0" />
                    <span className="font-body text-xl md:text-2xl font-semibold uppercase tracking-wider text-left whitespace-nowrap">
                      Diện tích:
                    </span>
                    <span className="font-body text-black/70 text-base md:text-lg font-medium">
                      {branch.area}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 w-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-black flex-shrink-0" />
                    <span className="font-body text-xl md:text-2xl font-semibold uppercase tracking-wider text-left whitespace-nowrap">
                      Số lượng máy:
                    </span>
                    <span className="font-body text-black/70 text-base md:text-lg font-medium">
                      {branch.machines}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 w-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-black flex-shrink-0" />
                    <span className="font-body text-xl md:text-2xl font-semibold uppercase tracking-wider text-left whitespace-nowrap">
                      Signature:
                    </span>
                    <span className="font-body text-black/70 text-base md:text-lg font-medium">
                      {branch.signature}
                    </span>
                  </div>
                  {/* Thanh hồng+xanh nhỏ dưới Signature */}
                  <div className="h-1.5 md:h-2 flex -mt-5 md:-mt-1 self-end">
                    <div className="h-full w-60 md:w-50" style={{ background: "#e92a90" }} />
                    <div className="h-full w-60 md:w-50" style={{ background: "#23c3f3" }} />
                  </div>
                </div>
              </div>

              {/* Thanh hồng + xanh dưới địa chỉ đã xoá (17/11/2026) */}
              {/* Action buttons — hiệu ứng đơn giản như trang Hệ thống HF: bo góc, rê chuột đổi nền xanh (17/11/2026) */}
              <div className="grid grid-cols-3 w-full max-w-[720px] gap-2 md:gap-3 mt-3 md:mt-5">
                <a
                  href={`/he-thong-2f/${branch.detailSlug}`}
                  className="flex items-center justify-center gap-1.5 px-1 md:px-3 py-3 md:py-3.5 rounded-none bg-black text-white text-sm md:text-base font-bold uppercase tracking-[0.04em] transition-colors duration-200 hover:bg-[#23c3f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#23c3f3] whitespace-nowrap"
                >
                  <ArrowUpRight className="w-3.5 h-3.5 md:w-4 md:h-4 flex-shrink-0" />
                  XEM CHI TIẾT
                </a>
                <a
                  href={branch.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 px-1 md:px-3 py-3 md:py-3.5 rounded-none bg-black text-white text-sm md:text-base font-bold uppercase tracking-[0.04em] transition-colors duration-200 hover:bg-[#23c3f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#23c3f3] whitespace-nowrap"
                >
                  <MapPin className="w-3.5 h-3.5 md:w-4 md:h-4 flex-shrink-0" />
                  GOOGLE MAPS
                </a>
                <a
                  href={`tel:${branch.hotline}`}
                  className="flex items-center justify-center gap-1.5 px-1 md:px-3 py-3 md:py-3.5 rounded-none bg-black text-white text-sm md:text-base font-bold uppercase tracking-[0.04em] transition-colors duration-200 hover:bg-[#23c3f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#23c3f3] whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5 md:w-4 md:h-4 flex-shrink-0" />
                  HOTLINE
                </a>
              </div>
            </div>
          </ScrollReveal>
      </div>
    </section>
    </>
  );
}
