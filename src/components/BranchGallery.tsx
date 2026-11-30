"use client";

import { useState } from "react";
import type { Video } from "@/data/stores";

interface BranchGalleryProps {
  images: string[];
  videos: Video[];
  name: string;
}

export default function BranchGallery({ images, videos, name }: BranchGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const hasVideo = videos.length > 0;
  const mediaItems = [
    ...(hasVideo && showVideo
      ? [{ type: "video" as const, src: videos[0].url, poster: videos[0].poster }]
      : []),
    ...images.map((src) => ({ type: "image" as const, src })),
  ];

  const goTo = (index: number) => {
    if (index < 0) index = mediaItems.length - 1;
    if (index >= mediaItems.length) index = 0;
    setCurrentIndex(index);
    setShowVideo(false);
  };

  return (
    <section className="relative w-full bg-black overflow-hidden" style={{ height: "clamp(50vh, 65vh, 80vh)" }}>
      {/* Slides */}
      {hasVideo && showVideo ? (
        <div className="absolute inset-0">
          <video
            autoPlay
            muted
            loop
            playsInline
            poster={videos[0].poster}
            className="absolute inset-0 w-full h-full object-cover"
            controls
          >
            <source src={videos[0].url} type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black/20" />
        </div>
      ) : (
        <div
          className="absolute inset-0 bg-cover bg-center transition-all duration-1000"
          style={{ backgroundImage: `url(${images[currentIndex % images.length]})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        </div>
      )}

      {/* Top gradient overlay */}
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/50 to-transparent pointer-events-none z-10" />

      {/* Brand watermark */}
      <div className="absolute top-6 left-6 z-10">
        <span className="font-druk-wide text-[10px] tracking-[0.15em] text-white/50 uppercase font-bold">HI FRIENDS GAMING</span>
      </div>

      {/* Image counter */}
      <div className="absolute bottom-6 left-6 z-10">
        <span className="font-druk-wide text-[12px] tracking-[0.1em] text-white/80">
          {String(currentIndex + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        </span>
      </div>

      {/* Controls */}
      <div className="absolute bottom-6 right-6 z-10 flex items-center gap-3">
        {/* Video toggle */}
        {hasVideo && (
          <button
            onClick={() => setShowVideo(!showVideo)}
            className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white px-4 py-2 transition-all uppercase font-druk-wide text-[10px] tracking-[0.15em] flex items-center gap-2"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              {showVideo ? (
                <><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></>
              ) : (
                <path d="M8 5v14l11-7z" />
              )}
            </svg>
            {showVideo ? "HÌNH ẢNH" : "VIDEO"}
          </button>
        )}

        {/* Nav buttons */}
        <button
          onClick={() => goTo(currentIndex - 1)}
          className="w-10 h-10 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white flex items-center justify-center transition-all"
          aria-label="Previous image"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <button
          onClick={() => goTo(currentIndex + 1)}
          className="w-10 h-10 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white flex items-center justify-center transition-all"
          aria-label="Next image"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>

      {/* Dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
        {images.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className={`transition-all duration-300 rounded-full ${
              i === currentIndex % images.length ? "bg-white w-6 h-[3px]" : "bg-white/40 w-3 h-[3px] hover:bg-white/70"
            }`}
            aria-label={`Go to image ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
