import type { ReactNode } from "react";
import { pageMetadata } from "@/lib/site-content";

// SEO riêng của trang (tiêu đề, mô tả, ảnh chia sẻ) sửa ở trang admin > Trang (26/11/2026)
export function generateMetadata() {
  return pageMetadata("diem-khac-biet");
}

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}