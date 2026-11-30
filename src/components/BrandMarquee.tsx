"use client";

import { useEffect, useRef, useState } from "react";

// Dãy băng logo chạy ngang, có tương tác:
// - Tự chạy (một vòng ~45s); rê chuột vào thì chạy chậm lại
// - Bấm giữ chuột (hoặc chạm giữ trên điện thoại): dãy băng đứng lại, kéo trái/phải để tua
// - Thả ra: trôi tiếp theo đà tay rồi tự chạy lại
const CYCLE_SECONDS = 45;

export default function BrandMarquee({ bgColor = "bg-black" }: { bgColor?: string }) {
  const pairs = Array(12).fill(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const st = useRef({ x: 0, vel: 0, speed: 1, hover: false, drag: false, startX: 0, startOffset: 0, lastX: 0, lastT: 0 });
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const row = rowRef.current;
    const track = trackRef.current;
    if (!row || !track) return;
    const reduce = false; // Luôn chạy băng chữ, kể cả máy bật giảm chuyển động (19/11/2026)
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
          const target = reduce ? 0 : s.hover ? 0.35 : 1;
          s.speed += (target - s.speed) * Math.min(1, dt * 6);
          s.x -= (w / CYCLE_SECONDS) * s.speed * dt;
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

  const logos = (prefix: string) =>
    pairs.map((_, i) => (
      <span key={`${prefix}${i}`} className="flex items-center" style={{ marginRight: "4rem" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo-marquee.png" alt="" draggable={false} className="h-4 md:h-7 w-auto inline-block" />
      </span>
    ));

  return (
    <section
      data-header-theme="dark"
      className={`bm w-full ${bgColor} overflow-hidden border-y border-white/5 ${held ? "is-held" : ""}`}
    >
      <style>{`
        .bm-strip{cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}
        .bm.is-held .bm-strip{cursor:grabbing}
      `}</style>
      <div
        className="bm-strip relative overflow-hidden py-3"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerEnter={() => (st.current.hover = true)}
        onPointerLeave={() => (st.current.hover = false)}
      >
        <div ref={rowRef} className="flex w-max will-change-transform">
          <div ref={trackRef} className="flex items-center whitespace-nowrap flex-shrink-0">
            {logos("a")}
          </div>
          <div className="flex items-center whitespace-nowrap flex-shrink-0" aria-hidden="true">
            {logos("b")}
          </div>
        </div>
      </div>
    </section>
  );
}
