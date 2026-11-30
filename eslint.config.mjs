import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // 26/11/2026: trang bắt mọi đường dẫn (src/app/[...missing], dùng cho chuyển hướng 301) làm luật này báo nhầm
    // ở mọi thẻ <a> (link tải file API, link #, link mở tab mới). Web vẫn dùng <Link> ở những chỗ cần chuyển trang nhanh.
    rules: { "@next/next/no-html-link-for-pages": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
