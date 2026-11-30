"use client";

import { useState } from "react";
import ScrollReveal from "./ScrollReveal";
import EditableText from "@/components/EditableText";
import EditableImage from "@/components/EditableImage";

// Mốc khai trương thật của 4 chi nhánh (khớp trang Về chúng tôi)
const timelineData: { year: string; heroImage?: string; events: { image: string; date: string; title: string; desc: string }[] }[] = [
  {
    year: "2026",
    heroImage: "/images/about/hi-friends-gaming-tinh-lo-10-khong-gian-medium-zone.webp",
    events: [
      {
        image: "/images/about/hi-friends-gaming-tinh-lo-10-vip-zone.webp",
        date: "09 / 2026",
        title: "HI FRIENDS TỈNH LỘ 10",
        desc: "Chi nhánh thứ tư, với không gian lấy cảm hứng từ concept Bunker.",
      },
    ],
  },
  {
    year: "2025",
    events: [
      {
        image: "/images/about/hi-friends-gaming-song-hanh-dan-may-v2.webp",
        date: "07 / 2025",
        title: "HI FRIENDS SONG HÀNH",
        desc: "Chi nhánh thứ ba, tiếp tục mở rộng hệ thống.",
      },
    ],
  },
  {
    year: "2024",
    events: [
      {
        image: "/images/about/hi-friends-gaming-to-hieu-quay-do-uong-v2.webp",
        date: "08 / 2024",
        title: "HI FRIENDS TÔ HIỆU",
        desc: "Chi nhánh thứ hai, mang tinh thần Hi Friends đến gần hơn với nhiều khách hàng.",
      },
    ],
  },
  {
    year: "2023",
    events: [
      {
        image: "/images/about/hi-friends-gaming-hong-lac-dan-may.webp",
        date: "08 / 2023",
        title: "HI FRIENDS HỒNG LẠC",
        desc: "Chi nhánh đầu tiên ra đời, đặt nền móng cho hệ thống Hi Friends.",
      },
    ],
  },
];

export default function TimelineSection() {
  const lastYear = timelineData[0].year;
  const fixedHeroImage = timelineData[0].heroImage || "https://hifriends.vn/wp-content/uploads/2026/01/NVA05965.jpg";
  const [activeYear, setActiveYear] = useState(lastYear);
  const activeData = timelineData.find((d) => d.year === activeYear) || timelineData[0];

  return (
    <ScrollReveal>
      <section className="w-full bg-white overflow-hidden" style={{ marginTop: "50px" }}>
        {/* ===== MOBILE / TABLET ===== */}
        <div className="lg:hidden">
          <div className="relative w-full overflow-hidden" style={{ paddingBottom: "133.33%" }}>
            <EditableImage
              id="home_timeline_hero"
              fallback={fixedHeroImage}
              alt="Hi Friends Gaming"
              className="absolute inset-0 w-full h-full object-cover"
              fit="cover"
              wrapperClassName="absolute inset-0"
              label="Timeline Hero Image"
            />
          </div>

          <div className="px-5 py-6">
            <h2
              className="font-druk text-black font-medium uppercase leading-[1.15] tracking-[-0.01em]"
              style={{ fontSize: "clamp(1.8rem, 5vw, 64px)", margin: "0 0 20px 0" }}
            >
              <EditableText id="home_timeline_heading" fallback="LỊCH SỬ PHÁT TRIỂN" label="Timeline Heading" />
            </h2>

            {/* Years */}
            <div className="flex gap-8 overflow-x-auto scrollbar-hide pb-3">
              {timelineData.map((item) => (
                <button
                  key={item.year}
                  onClick={() => setActiveYear(item.year)}
                  className={`font-druk uppercase whitespace-nowrap transition-colors duration-200 leading-[0.9] ${
                    activeYear === item.year
                      ? "text-[#ea3131]"
                      : "text-[#b8b8b8] hover:text-black/60"
                  }`}
                  style={{ fontSize: "clamp(32px, 6vw, 48px)" }}
                >
                  {item.year}
                </button>
              ))}
            </div>

            {/* Event cards */}
            <div
              className="flex gap-2.5 overflow-x-auto scrollbar-hide pb-4"
              style={{ scrollSnapType: "x mandatory" }}
            >
              {activeData.events.map((event, i) => (
                <div
                  key={i}
                  className="flex-shrink-0"
                  style={{ width: "clamp(240px, 60vw, 320px)", scrollSnapAlign: "start" }}
                >
                  <div className="relative w-full overflow-hidden bg-neutral-100" style={{ paddingBottom: "100%" }}>
                    <EditableImage
                      id={`home_timeline_${activeYear}_img_${i}`}
                      fallback={event.image}
                      alt={event.title}
                      className="absolute inset-0 w-full h-full object-cover"
                      fit="cover"
                      wrapperClassName="absolute inset-0"
                      label={`Timeline ${activeYear} Event ${i + 1}`}
                    />
                  </div>
                  <div className="mt-2 pr-1">
                    <span className="text-[11px] font-suisse text-black/50 block">
                      <EditableText id={`home_timeline_${activeYear}_date_${i}`} fallback={event.date} label={`Timeline ${activeYear} Date ${i + 1}`} />
                    </span>
                    <h3 className="font-druk-wide font-medium text-black uppercase leading-[1.1] text-[12px] mt-0.5">
                      <EditableText id={`home_timeline_${activeYear}_title_${i}`} fallback={event.title} label={`Timeline ${activeYear} Title ${i + 1}`} />
                    </h3>
                    <div className="font-suisse text-black/60 leading-[16px] text-[11px] mt-1">
                      <EditableText id={`home_timeline_${activeYear}_desc_${i}`} fallback={event.desc} label={`Timeline ${activeYear} Desc ${i + 1}`} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ===== DESKTOP (lg+): 40/60 grid ===== */}
        <div
          className="hidden lg:grid lg:grid-cols-[40%_60%]"
          style={{ gap: "10px", height: "calc(100vh - 64px)" }}
        >
          {/* LEFT — tall image */}
          <div className="relative overflow-hidden h-full">
            <EditableImage
              id="home_timeline_hero_desktop"
              fallback={fixedHeroImage}
              alt="Hi Friends Gaming"
              className="absolute inset-0 w-full h-full object-cover"
              fit="cover"
              wrapperClassName="absolute inset-0"
              label="Timeline Hero (Desktop)"
            />
          </div>

          {/* RIGHT — content */}
          <div className="overflow-y-auto h-full pl-4 pr-6">
            <h2
              className="font-druk text-black font-medium uppercase leading-[1.15] tracking-[-0.01em]"
              style={{ fontSize: "clamp(2rem, 5.5vw, 72px)", margin: "25px 0 20px 0" }}
            >
              <EditableText id="home_timeline_heading_desktop" fallback="LỊCH SỬ PHÁT TRIỂN" label="Timeline Heading (Desktop)" />
            </h2>

            {/* Year selector */}
            <ul className="flex gap-10 mb-4" style={{ margin: "12px 0" }}>
              {timelineData.map((item) => (
                <li key={item.year}>
                  <button
                    onClick={() => setActiveYear(item.year)}
                    className={`font-druk uppercase leading-[0.9] transition-colors duration-200 ${
                      activeYear === item.year
                        ? "text-[#ea3131] cursor-default"
                        : "text-[#b8b8b8] cursor-pointer hover:text-black/60"
                    }`}
                    style={{ fontSize: "clamp(24px, 3.5vw, 48px)" }}
                  >
                    {item.year}
                  </button>
                </li>
              ))}
            </ul>

            {/* Event cards */}
            <div
              className="flex gap-3 overflow-x-auto scrollbar-hide pb-6"
              style={{ scrollSnapType: "x mandatory" }}
            >
              {activeData.events.map((event, i) => (
                <div
                  key={i}
                  className="flex-shrink-0"
                  style={{ width: "clamp(260px, 22vw, 320px)", scrollSnapAlign: "start" }}
                >
                  {/* Image */}
                  <div className="relative w-full overflow-hidden bg-neutral-100" style={{ paddingBottom: "100%" }}>
                    <EditableImage
                      id={`home_timeline_${activeYear}_img_d_${i}`}
                      fallback={event.image}
                      alt={event.title}
                      className="absolute inset-0 w-full h-full object-cover"
                      fit="cover"
                      wrapperClassName="absolute inset-0"
                      label={`Timeline Desk ${activeYear} Event ${i + 1}`}
                    />
                    <div className="absolute bottom-2 left-2 bg-black/60 text-white font-druk-wide text-[9px] tracking-[0.1em] px-2 py-1">
                      {String(i + 1).padStart(2, "0")}
                    </div>
                  </div>
                  {/* Info */}
                  <div className="mt-2.5 pr-1">
                    <span className="text-[11px] font-suisse text-black/40 block">
                      <EditableText id={`home_timeline_${activeYear}_date_d_${i}`} fallback={event.date} label={`Timeline Desk ${activeYear} Date ${i + 1}`} />
                    </span>
                    <h3 className="font-druk-wide font-medium text-black uppercase leading-[1.2] text-[12px] mt-0.5">
                      <EditableText id={`home_timeline_${activeYear}_title_d_${i}`} fallback={event.title} label={`Timeline Desk ${activeYear} Title ${i + 1}`} />
                    </h3>
                    <div className="font-suisse text-black/60 leading-[16px] text-[11px] mt-1">
                      <EditableText id={`home_timeline_${activeYear}_desc_d_${i}`} fallback={event.desc} label={`Timeline Desk ${activeYear} Desc ${i + 1}`} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </ScrollReveal>
  );
}
