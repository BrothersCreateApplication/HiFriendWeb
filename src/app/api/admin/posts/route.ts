import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { errorJson, guardAdmin, requireAdmin } from "@/lib/admin-auth";
import { appendLog } from "@/lib/site-store";
import { normalizePost } from "@/lib/post-input";
import { listAllPosts, nextPostId, savePost, storeMode } from "@/lib/posts-store";

export const dynamic = "force-dynamic";

/** Danh sách tất cả bài (cả nháp) cho trang admin. */
export async function GET(req: NextRequest) {
  const denied = await guardAdmin(req, "posts");
  if (denied) return denied;
  try {
    const { posts, source } = await listAllPosts();
    return NextResponse.json({ posts, source, mode: storeMode() });
  } catch (e) {
    return errorJson(e);
  }
}

/** Tạo bài mới. */
export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req, "posts");
  if (auth.res) return auth.res;
  try {
    const input = await req.json();
    const id = await nextPostId();
    const { post, error } = normalizePost(input, id);
    if (!post) return NextResponse.json({ error }, { status: 400 });
    const { posts } = await listAllPosts();
    if (posts.some((p) => p.section === post.section && p.slug === post.slug)) {
      return NextResponse.json({ error: "Đường dẫn (slug) này đã có bài khác dùng trong cùng chuyên mục." }, { status: 409 });
    }
    await savePost(post);
    await appendLog({ user: auth.session.name, role: auth.session.role, action: post.published ? "Đăng bài mới" : "Tạo bài nháp", target: post.title });
    revalidatePath("/", "layout");
    return NextResponse.json({ post });
  } catch (e) {
    return errorJson(e);
  }
}
