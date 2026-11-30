import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { SAFE_MEDIA_NAME, UPLOAD_DIR } from "@/lib/posts-store";

// Phát ảnh đã tải lên khi web chạy ở chế độ lưu trên máy (chưa có Supabase).

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params;
  if (!SAFE_MEDIA_NAME.test(name)) return new NextResponse("Not found", { status: 404 });
  try {
    const buf = await fs.readFile(path.join(UPLOAD_DIR, name));
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "Content-Type": name.endsWith(".gif") ? "image/gif" : "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Disposition": "inline",
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "Cross-Origin-Resource-Policy": "same-origin",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
