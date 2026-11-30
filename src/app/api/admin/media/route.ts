import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { errorJson, requireAdmin } from "@/lib/admin-auth";
import { appendLog } from "@/lib/site-store";
import { deleteMedia, listMedia, SAFE_MEDIA_NAME, saveMedia } from "@/lib/posts-store";
import { slugify } from "@/lib/slug";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BYTES = 15 * 1024 * 1024; // 15MB ảnh gốc
const MAX_WIDTH = 2400; // ảnh rộng hơn được thu nhỏ về 2400px, đủ nét cho màn hình lớn

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req, "media");
  if (auth.res) return auth.res;
  try {
    return NextResponse.json({ items: await listMedia() });
  } catch (e) {
    return errorJson(e);
  }
}

/** Tải ảnh lên: tự chuyển sang .webp (giữ nguyên .gif động), đặt tên không dấu theo tên file. */
export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req, "media");
  if (auth.res) return auth.res;
  try {
    if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES + 1_000_000) {
      return NextResponse.json({ error: "Ảnh quá lớn (tối đa 15MB)." }, { status: 413 });
    }
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Chưa chọn ảnh." }, { status: 400 });
    if (file.size > MAX_BYTES) return NextResponse.json({ error: "Ảnh quá lớn (tối đa 15MB)." }, { status: 400 });
    if (!/^image\/(jpeg|png|webp|gif|avif)$/.test(file.type)) {
      return NextResponse.json({ error: "Chỉ nhận ảnh JPG, PNG, WEBP, GIF hoặc AVIF." }, { status: 400 });
    }
    const input = Buffer.from(await file.arrayBuffer());
    const isGif = file.type === "image/gif";
    if (isGif) {
      const signature = input.subarray(0, 6).toString("ascii");
      if (signature !== "GIF87a" && signature !== "GIF89a") {
        return NextResponse.json({ error: "File GIF không hợp lệ." }, { status: 400 });
      }
    }
    let out: Buffer;
    try {
      out = isGif
        ? input
        : await sharp(input, { limitInputPixels: 40_000_000, failOn: "error" }).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true }).webp({ quality: 86 }).toBuffer();
    } catch {
      return NextResponse.json({ error: "Không đọc được file ảnh này." }, { status: 400 });
    }
    const base = slugify(file.name.replace(/\.[^.]+$/, "")) || "anh";
    const name = `${base.slice(0, 60)}-${Date.now().toString(36)}.${isGif ? "gif" : "webp"}`;
    const item = await saveMedia(name, out, isGif ? "image/gif" : "image/webp");
    await appendLog({ user: auth.session.name, role: auth.session.role, action: "Tải ảnh lên", target: name });
    return NextResponse.json({ item });
  } catch (e) {
    return errorJson(e);
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin(req, "media");
  if (auth.res) return auth.res;
  try {
    const name = req.nextUrl.searchParams.get("name") ?? "";
    if (!SAFE_MEDIA_NAME.test(name)) return NextResponse.json({ error: "Tên ảnh không hợp lệ." }, { status: 400 });
    await deleteMedia(name);
    await appendLog({ user: auth.session.name, role: auth.session.role, action: "Xoá ảnh", target: name });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorJson(e);
  }
}
