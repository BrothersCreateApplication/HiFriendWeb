import type { Metadata } from "next";

// Khu quản trị: chặn công cụ tìm kiếm lập chỉ mục
export const metadata: Metadata = {
  title: "Quản trị – Hi Friends",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
