"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type React from "react";

// Ảnh mặc định (khi chưa sửa ở trang admin > Trang chủ)
const DEFAULT_SLIDES: { src: string; alt: string; href?: string }[] = [
  { src: "/images/section-1/hi-friends-banner-check-in-map-moi.webp", alt: "Sự kiện Check-in Map Mới tại Hi Friends" }, // 23/11/2026: banner Check-in Map Mới
  { src: "/images/section-1/hi-friends-welcome.webp", alt: "Hi Friends Gaming chào mừng bạn" },
  { src: "/images/section-1/hi-friends-gaming-center.webp", alt: "Không gian Hi Friends Gaming Center" },
];

// 23/11/2026: ảnh đầu trang kéo/vuốt qua lại được (chuột hoặc cảm ứng). Ảnh trượt theo tay, thả ra thì
// chuyển sang ảnh kế nếu kéo đủ xa hoặc vuốt nhanh. Đang kéo thì tạm dừng tự chạy. Bản cũ (mờ dần): HeroSection.tsx.bak-chua-keo
// 23/11/2026: kéo vô cực. Dải ảnh có thêm bản sao ảnh cuối ở đầu và ảnh đầu ở cuối; trượt tới bản sao xong thì
// nhảy ngầm (không hiệu ứng) về ảnh thật, nên kéo/tự chạy mãi một chiều vẫn liền mạch. Bản cũ: HeroSection.tsx.bak-chua-vo-cuc

export default function HeroSection({ slides = DEFAULT_SLIDES }: { slides?: { src: string; alt: string; href?: string }[] }) {
  const images = (slides.length ? slides : DEFAULT_SLIDES);
  const track = [images[images.length - 1], ...images, images[0]];
  const [pos, setPos] = useState(1); // vị trí trong dải ảnh có bản sao (1..n là ảnh thật)
  const [instant, setInstant] = useState(false); // true = nhảy ngầm không hiệu ứng
  const [drag, setDrag] = useState(0); // px đang kéo
  const [dragging, setDragging] = useState(false);
  const [tick, setTick] = useState(0); // đổi để khởi động lại bộ đếm tự chạy sau mỗi lần tương tác
  const totalSlides = images.length;
  const frameRef = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number; t: number; id: number; locked: "x" | "y" | null } | null>(null);
  const moved = useRef(false);
  const current = (((pos - 1) % totalSlides) + totalSlides) % totalSlides; // ảnh thật đang xem

  // đang đứng ở bản sao thì nhảy ngầm về ảnh thật tương ứng
  const normalize = useCallback(() => {
    setPos((p) => {
      if (p <= 0) { setInstant(true); return totalSlides; }
      if (p >= totalSlides + 1) { setInstant(true); return 1; }
      return p;
    });
  }, [totalSlides]);

  // bật lại hiệu ứng trượt sau khi trình duyệt đã vẽ xong cú nhảy ngầm
  useEffect(() => {
    if (!instant) return;
    let r2 = 0;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setInstant(false)); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, [instant]);

  useEffect(() => {
    if (dragging) return;
    const interval = setInterval(() => {
      // phòng khi tab bị ẩn làm lỡ cú nhảy ngầm: đang ở bản sao cuối thì về ảnh đầu
      setPos((p) => { if (p >= totalSlides + 1) { setInstant(true); return 1; } return p + 1; });
    }, 6000);
    return () => clearInterval(interval);
  }, [totalSlides, dragging, tick]);

  const goTo = useCallback((index: number) => {
    setPos(index);
    setTick((t) => t + 1);
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button")) return;
    normalize();
    start.current = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, locked: null };
    moved.current = false;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (!s.locked) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      s.locked = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (s.locked === "x") {
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
      }
    }
    if (s.locked !== "x") return;
    moved.current = true;
    const w = frameRef.current?.offsetWidth ?? 1;
    setDrag(Math.max(-w, Math.min(w, dx))); // vô cực: không còn lực cản ở ảnh đầu/cuối
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    start.current = null;
    if (!s || s.locked !== "x") return;
    const w = frameRef.current?.offsetWidth ?? 1;
    const dx = e.clientX - s.x;
    const v = dx / Math.max(1, performance.now() - s.t); // px/ms
    let next = pos;
    if (dx < -w * 0.15 || v < -0.5) next = pos + 1;
    else if (dx > w * 0.15 || v > 0.5) next = pos - 1;
    next = Math.max(0, Math.min(totalSlides + 1, next));
    setDragging(false);
    setDrag(0);
    goTo(next);
  };

  return (
    // 20/11/2026: ảnh đầu trang thu gọn thành khung nằm dưới thanh menu, chừa lề 2 bên và bên dưới (kiểu khung nổi)
    <section className="w-full bg-white pt-[72px] lg:pt-[80px] px-3 md:px-6 lg:px-8 pb-3 md:pb-6">
      <div
        ref={frameRef}
        className={`relative w-full overflow-hidden bg-white mt-2 md:mt-3 rounded-[18px] md:rounded-[28px] [clip-path:inset(0_round_18px)] md:[clip-path:inset(0_round_28px)] [transform:translateZ(0)] [backface-visibility:hidden] [isolation:isolate] select-none touch-pan-y ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
        style={{ height: "calc(100dvh - 80px - 95px)", minHeight: 360 }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(e) => { if (moved.current) { e.preventDefault(); e.stopPropagation(); moved.current = false; } }}
        aria-roledescription="carousel"
      >
        <div
          className="absolute inset-0 flex will-change-transform"
          style={{
            transform: `translate3d(calc(${-pos * 100}% + ${drag}px), 0, 0)`,
            transition: dragging || instant ? "none" : "transform 700ms cubic-bezier(.22,1,.36,1)",
          }}
          onTransitionEnd={(e) => { if (e.target === e.currentTarget) normalize(); }}
        >
          {track.map((slide, i) => (
            // 23/11/2026: ảnh tràn ra mỗi bên 1px, slide đang xem nằm trên cùng, để không lộ đường kẻ mảnh của ảnh bên cạnh ở mép khung
            <div
              key={i}
              className={`relative h-full w-full shrink-0 ${i === pos ? "z-[1]" : "z-0"}`}
              aria-hidden={i !== pos}
            >
              <div
                className="absolute inset-y-0 -left-px -right-px bg-cover bg-center"
                style={{ backgroundImage: `url(${slide.src})` }}
                role={i === pos ? "img" : undefined}
                aria-label={i === pos ? slide.alt : undefined}
              />
              {/* Banner có link (nhập ở admin): bấm vào ảnh để mở, kéo/vuốt thì không mở */}
              {slide.href && i === pos && (
                <a
                  href={slide.href}
                  aria-label={slide.alt || "Xem chi tiết"}
                  className="absolute inset-0"
                  draggable={false}
                  onClick={(e) => { if (moved.current) e.preventDefault(); }}
                />
              )}
            </div>
          ))}
        </div>

        {/* Navigation dots — bottom center */}
        <div className="absolute bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3 md:gap-4">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i + 1)}
              className={`transition-all duration-500 ease-out rounded-full ${
                i === current
                  ? "bg-white w-10 md:w-14 h-[3px] md:h-[4px]"
                  : "bg-white/40 w-4 md:w-6 h-[3px] md:h-[4px] hover:bg-white/70"
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
