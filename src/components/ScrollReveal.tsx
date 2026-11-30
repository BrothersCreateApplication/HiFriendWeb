"use client";

import { useRef, useEffect, useState, type ReactNode } from "react";

type RevealVariant = "up" | "down" | "left" | "right" | "scale" | "blur" | "none";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
}

export default function ScrollReveal({
  children,
  className = "",
  variant = "up",
  delay = 0,
  duration = 700,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const getStyle = (): React.CSSProperties => {
    const base: React.CSSProperties = {
      transition: `all ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
    };

    if (visible) {
      base.opacity = 1;
      base.transform = "translate3d(0, 0, 0) scale(1)";
      base.filter = "blur(0px)";
      return base;
    }

    base.opacity = 0;
    base.filter = variant === "blur" ? "blur(8px)" : "blur(0px)";

    switch (variant) {
      case "up":    base.transform = "translate3d(0, 40px, 0) scale(1)"; break;
      case "down":  base.transform = "translate3d(0, -40px, 0) scale(1)"; break;
      case "left":  base.transform = "translate3d(40px, 0, 0) scale(1)"; break;
      case "right": base.transform = "translate3d(-40px, 0, 0) scale(1)"; break;
      case "scale": base.transform = "translate3d(0, 0, 0) scale(0.9)"; break;
      case "blur":  base.transform = "translate3d(0, 0, 0) scale(0.95)"; break;
      case "none":  base.transform = "translate3d(0, 0, 0) scale(1)"; break;
    }

    return base;
  };

  return (
    <div ref={ref} style={getStyle()} className={className}>
      {children}
    </div>
  );
}
