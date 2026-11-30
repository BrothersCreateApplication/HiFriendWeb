"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

// Tiêu đề có 2 dấu sao đậm (VD "Hệ thống Hi Friends") với micro-interaction cùng kiểu slogan "Kết nối đam mê":
// - Cuộn tới: chữ trượt lên rõ dần, 2 dấu sao bật ra và xoay vòng (chạy lại mỗi lần cuộn tới)
// - Rê chuột: chữ và dấu sao lệch nhẹ theo con trỏ, dấu sao xoay 60° và to lên
// - Bấm: chữ lún xuống, dấu sao xoay nhanh nửa vòng
function Star({ color, side }: { color: string; side: "l" | "r" }) {
  return (
    <span className={`sh-pos sh-star sh-star-${side}`}>
      <span className="sh-par" style={{ "--d": 10 } as CSSProperties}>
        <svg viewBox="0 0 100 100" className="sh-svg" fill={color} aria-hidden="true">
          <rect x="39" y="2" width="22" height="96" rx="3" />
          <rect x="39" y="2" width="22" height="96" rx="3" transform="rotate(60 50 50)" />
          <rect x="39" y="2" width="22" height="96" rx="3" transform="rotate(120 50 50)" />
        </svg>
      </span>
    </span>
  );
}

export default function StarHeading({
  children,
  left,
  right,
  className = "",
  style,
}: {
  children: string;
  left: string;
  right: string;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.6) setOn(true);
        else if (!e.isIntersecting) setOn(false);
      },
      { threshold: [0, 0.6] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onMove = (e: React.PointerEvent<HTMLHeadingElement>) => {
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
        @keyframes shText{from{opacity:0;transform:translateY(40%);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}
        @keyframes shStar{from{opacity:0;transform:scale(0) rotate(-200deg)}to{opacity:1;transform:none}}
        .sh{--mx:0;--my:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
        .sh-pos{display:inline-block;opacity:0}
        .sh.is-on .sh-pos{animation:.7s cubic-bezier(.34,1.45,.64,1) both}
        .sh.is-on .sh-text{animation-name:shText;animation-timing-function:cubic-bezier(.22,1,.36,1)}
        .sh.is-on .sh-star-l{animation-name:shStar;animation-delay:.3s}
        .sh.is-on .sh-star-r{animation-name:shStar;animation-delay:.42s}
        .sh-par{display:block;transition:transform .35s cubic-bezier(.22,1,.36,1);
          transform:translate(calc(var(--mx)*var(--d)*1px),calc(var(--my)*var(--d)*1px))}
        .sh-svg,.sh-word{display:block;transition:transform .5s cubic-bezier(.34,1.56,.64,1)}
        .sh-svg{width:.95em;height:.95em}
        @media (hover:hover){
          .sh:hover .sh-star-l .sh-svg{transform:rotate(-60deg) scale(1.15)}
          .sh:hover .sh-star-r .sh-svg{transform:rotate(60deg) scale(1.15)}
        }
        .sh:active .sh-svg,.sh:active .sh-word{transition-duration:.18s}
        .sh:active .sh-word{transform:scale(.97)}
        .sh:active .sh-star-l .sh-svg{transform:rotate(-180deg) scale(.85)}
        .sh:active .sh-star-r .sh-svg{transform:rotate(180deg) scale(.85)}
        @media (prefers-reduced-motion: reduce) and (max-width: 0px){
          .sh-pos{opacity:1}.sh.is-on .sh-pos{animation:none}
          .sh-par,.sh-svg,.sh-word{transition:none;transform:none!important}
        }
      `}</style>
      <h2
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className={`sh select-none ${on ? "is-on" : ""} ${className}`}
        style={style}
      >
        <Star color={left} side="l" />
        <span className="sh-pos sh-text">
          <span className="sh-par" style={{ "--d": 5 } as CSSProperties}>
            <span className="sh-word">{children}</span>
          </span>
        </span>
        <Star color={right} side="r" />
      </h2>
    </>
  );
}
