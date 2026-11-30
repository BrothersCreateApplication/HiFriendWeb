"use client";

import Image from "next/image";
import Link from "next/link";
import { CYAN, PINK } from "@/components/BranchInfo";
import { Star } from "@/components/BranchFeature";
import type { NewsItem } from "@/data/news";
import { articleHref, formatDate } from "@/data/news-utils";

// Khối dựng trang Tin tức / Esport theo thiết kế "Cyber" (PDF Mục cửa hàng và tin tức, trang 3–4).

import type { NewsTab } from "@/data/news";

export function NewsTabs({ tabs }: { tabs: NewsTab[] }) {
  const activeIndex = tabs.findIndex((t) => t.active);
  return (
    <nav aria-label="Chuyên mục tin tức" className="max-w-6xl mx-auto px-5 md:px-8 pt-8 md:pt-12">
      <style>{`
        @keyframes newsTabPop{0%{transform:scale(0.92)}55%{transform:scale(1.08)}100%{transform:scale(1)}}
        @keyframes newsTabBarIn{from{width:0}to{width:100%}}
        .news-tab.is-active .news-tab-label{animation:newsTabPop 0.35s cubic-bezier(0.34,1.56,0.64,1)}
        .news-tab-bar{position:absolute;left:50%;bottom:0;height:4px;width:0;transform:translateX(-50%);
          background:linear-gradient(90deg,${PINK} 0 50%,${CYAN} 50% 100%);
          transition:width 0.35s cubic-bezier(0.4,0,0.2,1),opacity 0.2s}
        .news-tab.is-active .news-tab-bar{width:100%;animation:newsTabBarIn 0.35s cubic-bezier(0.4,0,0.2,1)}
        .news-tab-bar{display:none}
        .news-tab:active .news-tab-bar{height:5px}
        @media (prefers-reduced-motion: reduce) and (max-width: 0px){.news-tab-label,.news-tab-bar{animation:none!important;transition:none!important}}
      `}</style>
      <ul
        // Mobile: thanh tab cuộn ngang, cuộn sẵn tới tab đang chọn
        ref={(el) => {
          const li = el?.children[activeIndex] as HTMLElement | undefined;
          if (el && li && el.scrollWidth > el.clientWidth) el.scrollLeft = li.offsetLeft - el.offsetLeft - 20;
        }}
        className="flex md:justify-center gap-2 md:gap-3 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map((t) => (
          <li key={t.label} className="flex-shrink-0">
            <Link
              href={t.href}
              scroll={false}
              aria-current={t.active ? "page" : undefined}
              className={`news-tab relative block rounded-full px-5 md:px-6 py-2.5 md:py-3 font-body text-[12px] md:text-[13px] font-extrabold uppercase tracking-[0.03em] whitespace-nowrap select-none transition-[color,background-color,transform] duration-200 active:scale-[0.94] ${
                t.active ? "is-active bg-black text-white" : "bg-neutral-100 text-black/70 hover:bg-neutral-200 hover:text-black hover:-translate-y-[1px]"
              }`}
            >
              {/* key đổi khi tab được chọn để hiệu ứng "nảy" chạy lại mỗi lần bấm (giống tab chi nhánh trang chủ) */}
              <span key={t.active ? "on" : "off"} className="news-tab-label inline-block">{t.label}</span>
              {/* 20/11/2026: tab dạng nút bo tròn (viên thuốc), mục đang chọn nền đen chữ trắng */}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SectionTitle({ id, title, more, center }: { id?: string; title: string; more?: { label: string; href: string }; center?: boolean }) {
  // Tách chữ thành 2 khung: tiêu đề ngắn (≤3 chữ) tách sau chữ đầu, dài hơn thì sau 2 chữ đầu
  const words = title.split(" ");
  const n = words.length <= 3 ? 1 : 2;
  const head = words.slice(0, n).join(" ");
  const tail = words.slice(n).join(" ");
  return (
    <div id={id} className={`flex items-center gap-4 md:gap-6 mb-6 md:mb-10 scroll-mt-28${center ? " justify-center" : ""}`}>
      {/* Tiêu đề đồng bộ với các trang khác (19/11/2026): sao xanh + khung xanh + khung hồng, có chuyển động khi rê chuột */}
      <h2 className={`hf-hl flex flex-wrap items-center${center ? " justify-center" : ""} gap-x-3 md:gap-x-4 gap-y-2 min-w-0 font-druk font-black uppercase text-white leading-none text-[20px] sm:text-[24px] md:text-[30px]`}>
        <Star color={CYAN} rot="rotate-[8deg]" />
        <span className="hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] -rotate-2" style={{ background: CYAN }}>{head}</span>
        {tail && <span className="hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] whitespace-nowrap rotate-3" style={{ background: PINK }}>{tail}</span>}
        {center && <Star color={PINK} rot="rotate-[-10deg]" />}
      </h2>
      {/* center: tiêu đề ở giữa, không có line (20/11/2026) */}
      {!center && <span className="flex-1 h-px bg-black/15" aria-hidden="true" />}
      {more && (
        <Link href={more.href} className="font-suisse font-bold uppercase text-[12px] md:text-[14px] flex-shrink-0 hover:opacity-70" style={{ color: PINK }}>
          {more.label}
        </Link>
      )}
    </div>
  );
}

function ImageIcon({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 40" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <rect x="10" y="2" width="36" height="28" />
      <rect x="2" y="9" width="36" height="29" fill="black" />
      <circle cx="12" cy="18" r="2.5" />
      <path d="M4 36l11-11 6 6 5-5 10 10" />
    </svg>
  );
}

const CARD_SIZES = "(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw";

/** Thẻ bài: ảnh bo góc 16:9 + tiêu đề đậm viết hoa bên dưới (trang 4, carousel trang 3). */
export function NewsCard({ item }: { item: NewsItem }) {
  return (
    <article className="group">
      <Link href={articleHref(item)} className="block">
        <div className="relative w-full aspect-video overflow-hidden rounded-2xl bg-black">
          <Image
            src={item.image}
            alt={item.imageAlt}
            fill
            sizes={CARD_SIZES}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>
        <p className="font-suisse text-[11px] md:text-[12px] uppercase tracking-[0.08em] text-black/45 mt-3 px-1">
          {item.category} · {formatDate(item.date)}
        </p>
        <h3 className="font-suisse font-bold uppercase text-[15px] md:text-[17px] leading-[1.3] text-black mt-1 px-1 line-clamp-3 group-hover:text-[#e92a90] transition-colors">
          {item.cardTitle}
        </h3>
      </Link>
    </article>
  );
}

/** Thẻ trống khi chuyên mục chưa có bài. */
export function ComingSoonCard() {
  return (
    <div aria-hidden="true">
      <div className="w-full aspect-video rounded-2xl bg-black text-white flex flex-col items-center justify-center gap-3">
        <ImageIcon className="w-10 h-10 md:w-12 md:h-12" />
        <span className="font-suisse font-bold uppercase text-[12px] tracking-[0.2em] text-white/70">Sắp ra mắt</span>
      </div>
      <div className="mt-4 px-1 space-y-2">
        <div className="h-3 w-4/5 bg-black/10 rounded" />
        <div className="h-3 w-3/5 bg-black/10 rounded" />
      </div>
    </div>
  );
}

/** Thẻ lớn chữ trắng đè trên ảnh (khối Tin nổi bật trang 3). */
export function OverlayCard({ item, large = false, preload = false }: { item: NewsItem; large?: boolean; preload?: boolean }) {
  return (
    <Link
      href={articleHref(item)}
      className={`group relative block overflow-hidden rounded-3xl bg-black h-full ${large ? "min-h-[320px] md:min-h-[520px]" : "min-h-[220px] md:min-h-[250px]"}`}
    >
      <Image
        src={item.image}
        alt={item.imageAlt}
        fill
        preload={preload}
        sizes={large ? "(min-width: 1024px) 560px, 100vw" : "(min-width: 1024px) 560px, 100vw"}
        className="object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" aria-hidden="true" />
      <div className={`absolute left-0 right-0 bottom-0 ${large ? "p-6 md:p-10" : "p-6 md:p-7"}`}>
        <p className="font-suisse text-[11px] md:text-[12px] uppercase tracking-[0.08em] text-white/60">
          {item.category} · {formatDate(item.date)}
        </p>
        <h3
          className={`font-suisse font-bold uppercase text-white leading-[1.25] mt-1 line-clamp-3 ${
            large ? "text-[20px] md:text-[26px]" : "text-[16px] md:text-[19px]"
          }`}
        >
          {item.cardTitle}
        </h3>
      </div>
    </Link>
  );
}
