"use client";

import { useRef } from "react";
import type { NewsItem } from "@/data/news";
import { ComingSoonCard, NewsCard } from "./NewsParts";

function Arrow({ dir, label, onClick }: { dir: 1 | -1; label: string; onClick: (dir: 1 | -1) => void }) {
  return (
    <button
      type="button"
      onClick={() => onClick(dir)}
      aria-label={dir === -1 ? `Bài trước – ${label}` : `Bài tiếp theo – ${label}`}
      className={`hidden xl:flex absolute top-[28%] ${dir === -1 ? "-left-12" : "-right-12"} w-9 h-9 items-center justify-center text-black hover:opacity-60 transition-opacity`}
    >
      <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d={dir === -1 ? "M15 4l-8 8 8 8" : "M9 4l8 8-8 8"} />
      </svg>
    </button>
  );
}

/** Carousel 3 thẻ có mũi tên (trang 3). Thiếu bài thì bù thẻ "Sắp ra mắt" cho đủ 3. */
export default function NewsCarousel({ items, label }: { items: NewsItem[]; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const fillers = Math.max(0, 3 - items.length);
  const scrollable = items.length > 3;

  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 300) + 24), behavior: "smooth" });
  };

  return (
    <div className="relative">
      {scrollable && <Arrow dir={-1} label={label} onClick={scroll} />}
      <div
        ref={track}
        className="flex gap-6 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => (
          <div key={item.id} className="snap-start flex-shrink-0 w-[85%] md:w-[calc((100%-24px)/2)] lg:w-[calc((100%-48px)/3)]">
            <NewsCard item={item} />
          </div>
        ))}
        {Array.from({ length: fillers }, (_, i) => (
          <div key={`f${i}`} className="snap-start flex-shrink-0 w-[85%] md:w-[calc((100%-24px)/2)] lg:w-[calc((100%-48px)/3)]">
            <ComingSoonCard />
          </div>
        ))}
      </div>
      {scrollable && <Arrow dir={1} label={label} onClick={scroll} />}
    </div>
  );
}
