"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Ẩn header, footer của web khi đang ở trang quản trị /admin (26/11/2026). */
export default function HideOnAdmin({ children }: { children: ReactNode }) {
  const path = usePathname();
  return path?.startsWith("/admin") ? null : <>{children}</>;
}
