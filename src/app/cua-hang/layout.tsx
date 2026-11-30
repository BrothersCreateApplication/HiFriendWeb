import type { Metadata } from "next";
import { SHOW_ONLINE_STORE } from "@/lib/features";

// Khi cửa hàng online đang tạm ẩn, trang /cua-hang vẫn mở được bằng link trực tiếp
// nhưng báo Google không lập chỉ mục.
export const metadata: Metadata = SHOW_ONLINE_STORE ? {} : { robots: { index: false, follow: false } };

export default function CuaHangLayout({ children }: { children: React.ReactNode }) {
  return children;
}
