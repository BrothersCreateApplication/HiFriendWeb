"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { FcoMoment } from "@/data/fcoTeam";

/** Lưới ảnh "Khoảnh khắc", bấm để phóng to (Esc / bấm nền để đóng, phím mũi tên để chuyển). */
export default function MomentsGallery({ items }: { items: FcoMoment[] }) {
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % items.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + items.length) % items.length));
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, items.length]);

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
        {items.map((m, i) => (
          <Thumb key={m.src} item={m} onClick={() => setOpen(i)} className="aspect-square" sizes="(min-width: 1152px) 370px, (min-width: 768px) 33vw, 50vw" />
        ))}
      </div>

      {open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={items[open].caption}
          className="fixed inset-0 z-[100] bg-black/90 flex flex-col items-center justify-center p-4 md:p-10"
          onClick={() => setOpen(null)}
        >
          <div className="relative w-full max-w-4xl flex-1 min-h-0" onClick={(e) => e.stopPropagation()}>
            <Image src={items[open].src} alt={items[open].alt} fill sizes="100vw" className="object-contain" />
          </div>
          <p className="font-suisse text-white/80 text-[14px] text-center mt-4 max-w-2xl" onClick={(e) => e.stopPropagation()}>
            {items[open].caption}
          </p>
          <button
            type="button"
            onClick={() => setOpen(null)}
            aria-label="Đóng ảnh"
            className="absolute top-4 right-4 md:top-6 md:right-6 text-white w-11 h-11 flex items-center justify-center text-3xl leading-none hover:opacity-70"
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}

function Thumb({ item, onClick, className, sizes }: { item: FcoMoment; onClick: () => void; className: string; sizes: string }) {
  return (
    <figure className="group">
      <button type="button" onClick={onClick} aria-label={`Phóng to ảnh: ${item.caption}`} className={`relative block w-full overflow-hidden rounded-none bg-black ${className}`}>
        <Image src={item.src} alt={item.alt} fill sizes={sizes} className="object-cover transition-transform duration-700 group-hover:scale-105" />
      </button>
      <figcaption className="font-suisse text-[12px] md:text-[13px] text-black/55 mt-2 px-1 leading-snug">{item.caption}</figcaption>
    </figure>
  );
}
