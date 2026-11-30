"use client";

import { useEffect, useRef, type PointerEvent as RPointerEvent } from "react";
import ScrollReveal from "./ScrollReveal";
import { CYAN, PINK } from "@/components/BranchInfo";
import { Star } from "@/components/BranchFeature";

const LOGO_BASE = "/images/logodoitac";

const mainBrands = [
  { name: "Intel", file: "Intel-logo-2.png" },
  { name: "NVIDIA", file: "nvidia-ngang.png", maxW: 300 },
  { name: "AMD", file: "AMD_Logo.png" },
];

const gridBrands = [
  { name: "ASUS", file: "AsusTek-black-logo.png" },

  { name: "Colorful", file: "COLORFUL-IGAME-DIS-NWH-LOGO-MAIN.png" },
  { name: "HyperX", file: "HyperX_Logo.svg.webp" },
  { name: "INNO3D", file: "inno3d-seeklogo.png" },
  { name: "Logitech", file: "Logitech_logo.png" },
  { name: "Cypus", file: "logo.png" },
  { name: "Samsung", file: "Samsung_Orig_Wordmark_BLACK_RGB.png" },
  { name: "Segotep", file: "segotep.webp", scale: 2 },
  { name: "KTC", file: "KTC-logo-bk-vertical.png" },
  { name: "Thermaltake", file: "Cropped-tt-premium-edition-logo-black-1.png" },
  // ZOWIE vuông nhỏ bỏ khỏi dãy băng vì đã có bản ngang rõ hơn (20/11/2026)
  { name: "Razer", file: "[CITYPNG.COM]HD Razer Green Logo PNG - 3000x3000.png", scale: 2.4 },
  { name: "6a47b560", file: "6a47b5601b6695709b8eb9857960e161.png" },
  { name: "ae3cdd72", file: "ae3cdd72c498945f7a0809dd2f5ccddd.png" },
  { name: "Machenike", file: "5279ae78-e419-4fce-8135-bfd5d296154f.png", scale: 1.7 },
  { name: "LOGO", file: "LOGO-1-e1689743296789.png" },
  { name: "pngegg", file: "pngegg.png", scale: 2.2 },
  { name: "pngwing", file: "pngwing.com.png" },
  { name: "Logo 1", file: "image.png" },
  { name: "Logo 2", file: "images.png", scale: 2.4 },

  // Logo ZOWIE ngang màu trắng: cần đảo màu để hiện trên nền trắng
  { name: "ZOWIE", file: "Logo-Variations-Horizontal_Monochrome-Black-Background-1.png", invert: true },
];

const bigBrands = [
  ...mainBrands,
  { name: "LG", file: "LG_logo_(2014).svg.webp" },
  { name: "VNG", file: "VNG_Corp._logo.svg.webp" },
  { name: "Nexon", file: "Nexon_Logo.png" },
];

// Một dãy băng logo: tự chạy, kéo chuột / vuốt qua lại được (20/11/2026).
// Lặp 3 lần nội dung, vị trí luôn được quấn trong 1/3 chiều dài để chạy liền mạch.
function LogoBand({ list, reverse = false, big = false }: { list: { name: string; file: string; invert?: boolean; scale?: number; maxW?: number }[]; reverse?: boolean; big?: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const st = useRef({ x: 0, dragging: false, startX: 0, startOff: 0, lastX: 0, vel: 0, hover: false, moved: false });

  // Tối ưu (20/11/2026): chỉ chạy khi dãy băng đang hiện trên màn hình và tab đang mở,
  // đo chiều dài 1 lần (ResizeObserver) thay vì đo lại mỗi khung hình -> không gây giật khi cuộn trang.
  useEffect(() => {
    const track = trackRef.current;
    const wrap = wrapRef.current;
    if (!track || !wrap) return;
    const speed = (big ? 40 : 30) * (reverse ? 1 : -1); // px/giây
    let raf = 0;
    let last = 0;
    let third = track.scrollWidth / 3;
    let visible = false;
    const ro = new ResizeObserver(() => {
      third = track.scrollWidth / 3;
    });
    ro.observe(track);
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      const s = st.current;
      if (!s.dragging && third > 0) {
        // quán tính sau khi buông tay, rồi trở về tốc độ tự chạy
        s.vel *= Math.pow(0.92, dt * 60);
        const auto = s.hover ? 0 : speed;
        s.x += (auto + s.vel) * dt;
      }
      if (third > 0) {
        while (s.x <= -third) s.x += third;
        while (s.x > 0) s.x -= third;
      }
      track.style.transform = `translate3d(${s.x}px,0,0)`;
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (raf || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(wrap);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [big, reverse]);

  const onDown = (e: RPointerEvent) => {
    const s = st.current;
    s.dragging = true;
    s.moved = false;
    s.startX = e.clientX;
    s.lastX = e.clientX;
    s.startOff = s.x;
    s.vel = 0;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: RPointerEvent) => {
    const s = st.current;
    if (!s.dragging) return;
    const dx = e.clientX - s.startX;
    if (Math.abs(dx) > 3) s.moved = true;
    s.vel = (e.clientX - s.lastX) * 60;
    s.lastX = e.clientX;
    s.x = s.startOff + dx;
  };
  const onUp = (e: RPointerEvent) => {
    const s = st.current;
    s.dragging = false;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
  };

  return (
    <div
      ref={wrapRef}
      className="hf-pb-mask w-full overflow-hidden bg-white py-5 md:py-6 cursor-grab active:cursor-grabbing select-none touch-pan-y"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerEnter={() => (st.current.hover = true)}
      onPointerLeave={() => (st.current.hover = false)}
    >
      <div ref={trackRef} className="flex w-max items-center will-change-transform">
        {[0, 1, 2].map((k) => (
          <div key={k} className="flex shrink-0 items-center" aria-hidden={k > 0}>
            {list.map((brand) => (
              <span key={brand.file + k} className="hf-pb-logo flex items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${LOGO_BASE}/${brand.file}`}
                  alt={k === 0 ? brand.name : ""}
                  loading="lazy"
                  draggable={false}
                  style={{ ...(brand.scale ? { transform: `scale(${brand.scale})` } : {}), ...(brand.maxW ? { maxWidth: brand.maxW } : {}) }}
                  className={`pointer-events-none object-contain w-auto grayscale ${brand.invert ? "invert" : ""} ${big ? "h-10 md:h-14 max-w-[180px] mx-10 md:mx-16" : "h-8 md:h-10 max-w-[130px] mx-8 md:mx-12"}`}
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PartnersStrategicSection() {
  return (
    <section className="hf-pb w-full bg-white pt-10 md:pt-14 pb-12 md:pb-16">
      <style>{`
        .hf-pb-logo img{transition:scale .35s cubic-bezier(.34,1.56,.64,1),filter .3s ease}
        .hf-pb-logo:hover img{scale:1.18;filter:none!important}
        .hf-pb-logo:hover img.invert{filter:invert(1)!important}
        .hf-pb-mask{-webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}
      `}</style>
      {/* Tiêu đề căn giữa, đồng bộ headline toàn web (20/11/2026) */}
      <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16 mb-8 md:mb-10">
        <ScrollReveal variant="up" delay={150} duration={700}>
          <h3 className="hf-hl flex flex-wrap justify-center items-center gap-x-3 md:gap-x-4 gap-y-2 font-druk font-black uppercase text-white leading-none text-[20px] sm:text-[24px] md:text-[30px]">
            <Star color={CYAN} rot="rotate-[8deg]" />
            <span className="hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] -rotate-3 top-[-0.06em]" style={{ background: CYAN }}>Đối tác</span>
            <span className="hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] whitespace-nowrap rotate-1 top-[0.22em]" style={{ background: PINK }}>Chiến lược</span>
            <Star color={PINK} rot="-rotate-[12deg]" />
          </h3>
        </ScrollReveal>
      </div>

      {/* Logo chuyển thành 2 dãy băng chạy ngược chiều (20/11/2026). Bản lưới cũ: .bak-luoi-logo */}
      <ScrollReveal variant="up" delay={200} duration={700}>
        <div className="flex flex-col">
          <LogoBand list={bigBrands} big />
          <div className="-mt-px">
            <LogoBand list={gridBrands} reverse />
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
