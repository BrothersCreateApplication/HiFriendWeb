"use client";

import { useEffect, useRef, useState } from "react";

// Slogan "Kết nối đam mê – Kiến tạo giá trị" tách 4 lớp (ảnh gốc 2400×518) để làm micro-interaction:
// - Cuộn tới: ô xanh trượt từ trái, ô hồng trượt từ phải, 2 dấu sao bật ra và xoay (chạy lại mỗi lần cuộn tới)
// - Rê chuột: các lớp lệch nhẹ theo con trỏ (parallax), dấu sao xoay 60°, 2 ô tách nhẹ ra
// - Bấm: cả cụm lún xuống, dấu sao xoay nhanh nửa vòng
const BASE = "/images/about/slogan";
const LAYERS = [
  { id: "o-xanh", left: 11.292, top: 1.931, width: 51.042, depth: 6 },
  { id: "o-hong", left: 38.583, top: 54.054, width: 50.167, depth: 9 },
  { id: "sao-xanh", left: 0.417, top: 38.803, width: 10.042, depth: 14 },
  { id: "sao-hong", left: 89.833, top: 53.089, width: 9.75, depth: 14 },
] as const;

export default function SloganKetNoi() {
  const ref = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.4) setOn(true);
        else if (!e.isIntersecting) setOn(false);
      },
      { threshold: [0, 0.4] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", String((e.clientX - r.left) / r.width - 0.5));
    el.style.setProperty("--my", String((e.clientY - r.top) / r.height - 0.5));
  };
  const onLeave = () => {
    ref.current?.style.setProperty("--mx", "0");
    ref.current?.style.setProperty("--my", "0");
  };

  return (
    <>
      <style>{`
        @keyframes sgLeft{from{opacity:0;transform:translateX(-14%) rotate(-5deg)}to{opacity:1;transform:none}}
        @keyframes sgRight{from{opacity:0;transform:translateX(14%) rotate(4deg)}to{opacity:1;transform:none}}
        @keyframes sgStar{from{opacity:0;transform:scale(0) rotate(-200deg)}to{opacity:1;transform:none}}
        .sg{--mx:0;--my:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
        .sg-pos{position:absolute;display:block;opacity:0}
        .sg.is-on .sg-pos{animation:.7s cubic-bezier(.34,1.45,.64,1) both}
        .sg.is-on .sg-o-xanh{animation-name:sgLeft}
        .sg.is-on .sg-o-hong{animation-name:sgRight;animation-delay:.12s}
        .sg.is-on .sg-sao-xanh{animation-name:sgStar;animation-delay:.38s}
        .sg.is-on .sg-sao-hong{animation-name:sgStar;animation-delay:.5s}
        .sg-par{display:block;transition:transform .35s cubic-bezier(.22,1,.36,1);
          transform:translate(calc(var(--mx)*var(--d)*1px),calc(var(--my)*var(--d)*1px))}
        .sg-img{display:block;width:100%;height:auto;user-select:none;-webkit-user-drag:none;
          transition:transform .5s cubic-bezier(.34,1.56,.64,1)}
        @media (hover:hover){
          .sg:hover .sg-sao-xanh .sg-img{transform:rotate(-60deg) scale(1.12)}
          .sg:hover .sg-sao-hong .sg-img{transform:rotate(60deg) scale(1.12)}
          .sg:hover .sg-o-xanh .sg-img{transform:translate(-1.5%,-4%) rotate(-1deg)}
          .sg:hover .sg-o-hong .sg-img{transform:translate(1.5%,4%) rotate(.8deg)}
        }
        .sg:active .sg-img{transition-duration:.18s}
        .sg:active .sg-o-xanh .sg-img,.sg:active .sg-o-hong .sg-img{transform:scale(.96)}
        .sg:active .sg-sao-xanh .sg-img{transform:rotate(-180deg) scale(.85)}
        .sg:active .sg-sao-hong .sg-img{transform:rotate(180deg) scale(.85)}
        @media (prefers-reduced-motion: reduce) and (max-width: 0px){
          .sg-pos{opacity:1}.sg.is-on .sg-pos{animation:none}
          .sg-par,.sg-img{transition:none;transform:none!important}
        }
      `}</style>
      <span
        ref={ref}
        role="img"
        aria-label="Kết nối đam mê – Kiến tạo giá trị"
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className={`sg relative block w-full max-w-[820px] mx-auto select-none ${on ? "is-on" : ""}`}
        style={{ aspectRatio: "2400 / 518" }}
      >
        {LAYERS.map((l) => (
          <span
            key={l.id}
            className={`sg-pos sg-${l.id}`}
            style={{ left: `${l.left}%`, top: `${l.top}%`, width: `${l.width}%` }}
          >
            <span className="sg-par" style={{ "--d": l.depth } as React.CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${BASE}/${l.id}.png`} alt="" draggable={false} className="sg-img no-round" />
            </span>
          </span>
        ))}
      </span>
    </>
  );
}
