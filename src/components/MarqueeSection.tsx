"use client";

import EditableText from "@/components/EditableText";

export default function MarqueeSection({ text = "HF – CHƠI NÉT FEN", className = "", repeat = true, textColor = "text-black/80" }: { text?: string; className?: string; repeat?: boolean; textColor?: string }) {
  const pairs = Array(10).fill([text, "✕"]);

  return (
    <section className={`w-full bg-white overflow-hidden border-y border-black/5 ${className}`}>
      <div className="relative flex overflow-hidden py-4 md:py-5">
        {/* Track 1 */}
        <div
          className={`flex items-center whitespace-nowrap ${repeat ? "animate-marquee" : "animate-marquee-once"}`}
          style={{ flexShrink: 0 }}
        >
          {pairs.map((pair, i) => (
            <span key={i} className="flex items-center" style={{ marginRight: "3rem" }}>
              <span className={`font-body ${textColor} text-xs md:text-sm font-bold italic uppercase tracking-[0.04em] leading-none mr-6 md:mr-8`}>
                <EditableText
                  id={`home_marquee_text`}
                  fallback={text}
                  label="Marquee Text"
                />
              </span>
              <span className="text-black/15 text-sm md:text-base font-body leading-none">
                {pair[1]}
              </span>
            </span>
          ))}
        </div>

        {/* Track 2 (only if repeating) */}
        {repeat && (
        <div
          className="flex items-center whitespace-nowrap animate-marquee"
          style={{ flexShrink: 0 }}
        >
          {pairs.map((pair, i) => (
            <span key={`b-${i}`} className="flex items-center" style={{ marginRight: "3rem" }}>
              <span className={`font-body ${textColor} text-xs md:text-sm font-bold italic uppercase tracking-[0.04em] leading-none mr-6 md:mr-8`}>
                <EditableText
                  id={`home_marquee_text`}
                  fallback={text}
                  label="Marquee Text"
                />
              </span>
              <span className="text-black/15 text-sm md:text-base font-body leading-none">
                {pair[1]}
              </span>
            </span>
          ))}
        </div>
        )}
      </div>
    </section>
  );
}
