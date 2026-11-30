import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Chỉ rõ thư mục gốc cho Turbopack để nó luôn tìm thấy gói "next" trong node_modules của dự án.
  // Thiếu dòng này, trên Windows Turbopack có lúc đoán sai gốc và báo "Next.js package not found",
  // làm trang dev tự tải lại liên tục.
  turbopack: {
    root: path.resolve(__dirname),
  },
  // Ảnh tải lên ở trang admin nằm trên Supabase Storage (26/11/2026)
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
    dangerouslyAllowSVG: false,
    contentDispositionType: "attachment",
  },
};

export default nextConfig;
