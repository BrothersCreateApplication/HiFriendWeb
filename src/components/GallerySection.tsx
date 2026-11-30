"use client";

import { useEffect, useRef, useState } from "react";

const GALLERY_PATH = "/images/gallery";

interface GalleryItem {
  id: number;
  previews: string[];
}

const items: GalleryItem[] = [
  { id: 1, previews: [`${GALLERY_PATH}/1.webp`, `${GALLERY_PATH}/1-1.webp`, `${GALLERY_PATH}/1-2.webp`] },
  { id: 2, previews: [`${GALLERY_PATH}/2.webp`, `${GALLERY_PATH}/2-1.webp`, `${GALLERY_PATH}/2-2.webp`] },
  { id: 3, previews: [`${GALLERY_PATH}/3.webp`, `${GALLERY_PATH}/3-1.webp`, `${GALLERY_PATH}/3-2.webp`] },
  { id: 4, previews: [`${GALLERY_PATH}/4.webp`, `${GALLERY_PATH}/4-1.webp`] },
  { id: 5, previews: [`${GALLERY_PATH}/5.webp`, `${GALLERY_PATH}/5-1.webp`, `${GALLERY_PATH}/5-2.webp`] },
];

// Dãy ảnh chạy ngang, có tương tác (giống dãy băng logo):
// - Tự chạy; rê chuột vào thì chạy chậm lại, ảnh đang rê sẽ đổi dần qua các ảnh phụ
// - Bấm giữ chuột (hoặc chạm giữ trên điện thoại): dãy ảnh đứng lại, kéo trái/phải để xem qua lại
// - Thả ra: trôi tiếp theo đà tay rồi tự chạy lại
const SPEED_PX_PER_SEC = 66;

export default function GallerySection() {
  const rowRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const st = useRef({ x: 0, vel: 0, speed: 1, hover: false, drag: false, startX: 0, startOffset: 0, lastX: 0, lastT: 0 });
  const [held, setHeld] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [previewIdx, setPreviewIdx] = useState(0);

  useEffect(() => {
    const row = rowRef.current;
    const track = trackRef.current;
    if (!row || !track) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const s = st.current;
      const dt = Math.min(64, now - last) / 1000;
      last = now;
      const w = width || 1; // 23/11/2026: đọc bề rộng đã lưu, không đo lại mỗi khung hình
      if (!s.drag) {
        if (Math.abs(s.vel) > 8) {
          // Trôi theo đà tay sau khi thả, giảm dần
          s.x += s.vel * dt;
          s.vel *= Math.pow(0.03, dt);
        } else {
          s.vel = 0;
          const target = reduce ? 0 : s.hover ? 0.3 : 1;
          s.speed += (target - s.speed) * Math.min(1, dt * 6);
          s.x -= SPEED_PX_PER_SEC * s.speed * dt;
        }
      }
      // Giữ vị trí trong một vòng để chạy vô tận
      s.x = ((s.x % w) - w) % w;
      row.style.transform = `translate3d(${s.x}px,0,0)`;
      raf = requestAnimationFrame(loop);
    };
    // 23/11/2026 (mượt hơn): chỉ chạy khi dải đang hiện trên màn hình và tab đang mở, đỡ tốn CPU/pin
    let width = track.offsetWidth;
    const ro = new ResizeObserver(() => { width = track.offsetWidth; });
    ro.observe(track);
    let visible = true;
    const start = () => {
      if (raf || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    }, { rootMargin: "200px 0px" });
    io.observe(row.parentElement ?? row);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    start();
    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Ảnh đang rê chuột: đổi qua các ảnh phụ mỗi 0.9s (không đổi khi đang kéo)
  useEffect(() => {
    if (hovered === null || held) return;
    const t = setInterval(() => setPreviewIdx((p) => p + 1), 900);
    return () => clearInterval(t);
  }, [hovered, held]);

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = st.current;
    e.currentTarget.setPointerCapture(e.pointerId);
    s.drag = true;
    s.vel = 0;
    s.startX = s.lastX = e.clientX;
    s.startOffset = s.x;
    s.lastT = performance.now();
    setHeld(true);
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = st.current;
    if (!s.drag) return;
    const now = performance.now();
    const dt = Math.max(1, now - s.lastT) / 1000;
    s.vel = s.vel * 0.6 + ((e.clientX - s.lastX) / dt) * 0.4;
    s.lastX = e.clientX;
    s.lastT = now;
    s.x = s.startOffset + (e.clientX - s.startX);
  };
  const onUp = () => {
    const s = st.current;
    if (!s.drag) return;
    s.drag = false;
    // Đứng yên lúc thả thì không trôi
    if (performance.now() - s.lastT > 80) s.vel = 0;
    s.vel = Math.max(-3000, Math.min(3000, s.vel));
    setHeld(false);
  };

  const cards = (prefix: string) =>
    items.map((item, i) => {
      const key = prefix === "a" ? i : i + items.length;
      const active = hovered === key ? previewIdx % item.previews.length : 0;
      return (
        <div
          key={`${prefix}${i}`}
          className="relative w-[55vw] h-[55vw] md:w-[42vw] md:h-[42vw] lg:w-[32vw] lg:h-[32vw] max-w-[500px] max-h-[500px] mr-4 md:mr-6 flex-shrink-0 overflow-hidden bg-neutral-100"
          onPointerEnter={(e) => {
            if (e.pointerType !== "mouse") return;
            setPreviewIdx(0);
            setHovered(key);
          }}
          onPointerLeave={() => setHovered((h) => (h === key ? null : h))}
        >
          {item.previews.map((src, pi) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={pi}
              src={src}
              alt={pi === 0 ? `Trải nghiệm Hi Friends ${item.id}` : ""}
              loading="lazy"
              decoding="async"
              draggable={false}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
                pi === active ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
        </div>
      );
    });

  return (
    <section className={`hf-gallery w-full bg-white overflow-hidden pt-1 md:pt-2 pb-8 md:pb-12 ${held ? "is-held" : ""}`}>
      <style>{`
        .hf-gallery-strip{cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}
        .hf-gallery.is-held .hf-gallery-strip{cursor:grabbing}
      `}</style>
      <div
        className="hf-gallery-strip relative overflow-hidden"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerEnter={() => (st.current.hover = true)}
        onPointerLeave={() => (st.current.hover = false)}
      >
        <div ref={rowRef} className="flex w-max will-change-transform">
          <div ref={trackRef} className="flex flex-shrink-0">
            {cards("a")}
          </div>
          <div className="flex flex-shrink-0" aria-hidden="true">
            {cards("b")}
          </div>
        </div>
      </div>
    </section>
  );
}
