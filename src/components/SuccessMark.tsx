"use client";

import type React from "react";

// Dùng chung cho các form: ô dấu tích xanh lá bật ra + pháo giấy (20/11/2026)
// Hiệu ứng đăng ký thành công (20/11/2026): ô xanh bật ra, dấu tích tự vẽ, pháo giấy xanh lá bung quanh, chữ trồi lên.
const CONFETTI = [
  { x: -70, y: -40, c: "#16a34a", r: 40 }, { x: 70, y: -46, c: "#22c55e", r: -30 }, { x: -86, y: 10, c: "#22c55e", r: 70 },
  { x: 88, y: 6, c: "#16a34a", r: -60 }, { x: -50, y: 50, c: "#16a34a", r: 20 }, { x: 54, y: 48, c: "#22c55e", r: -20 },
  { x: -20, y: -66, c: "#22c55e", r: 15 }, { x: 24, y: -64, c: "#16a34a", r: -45 }, { x: 0, y: 64, c: "#86efac", r: 45 },
  { x: -100, y: -18, c: "#86efac", r: 10 },
];
export default function SuccessMark() {
  return (
    <span className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center" aria-hidden="true">
      <style>{`
        @keyframes hfOkPop{0%{transform:scale(0) rotate(-45deg)}60%{transform:scale(1.18) rotate(-2deg)}100%{transform:scale(1) rotate(-6deg)}}
        @keyframes hfOkDraw{to{stroke-dashoffset:0}}
        @keyframes hfOkBurst{0%{transform:translate(0,0) rotate(0) scale(.4);opacity:1}80%{opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--r)) scale(1);opacity:0}}
        @keyframes hfOkUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
        .hf-ok-box{animation:hfOkPop .55s cubic-bezier(.34,1.56,.64,1) both}
        .hf-ok-path{stroke-dasharray:24;stroke-dashoffset:24;animation:hfOkDraw .35s ease-out .4s forwards}
        .hf-ok-bit{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px 0 0 -4px;opacity:0;animation:hfOkBurst .8s cubic-bezier(.22,1,.36,1) .3s both}
        .hf-ok-up{animation:hfOkUp .45s ease-out both}
      `}</style>
      {CONFETTI.map((b, k) => (
        <span key={k} className="hf-ok-bit" style={{ background: b.c, ["--dx" as string]: `${b.x}px`, ["--dy" as string]: `${b.y}px`, ["--r" as string]: `${b.r * 4}deg` } as React.CSSProperties} />
      ))}
      <span className="hf-ok-box flex h-14 w-14 items-center justify-center bg-[#22c55e]">{/* 20/11/2026: xanh lá báo thành công */}
        <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="#fff" strokeWidth="4.2" strokeLinecap="square">
          <path className="hf-ok-path" d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>
    </span>
  );
}
