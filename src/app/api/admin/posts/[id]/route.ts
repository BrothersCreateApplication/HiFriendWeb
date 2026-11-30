import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { errorJson, guardAdmin, requireAdmin } from "@/lib/admin-auth";
import { normalizePost } from "@/lib/post-input";
import { deletePost, listAllPosts, savePost } from "@/lib/posts-store";
import { appendLog } from "@/lib/site-store";
import { upsertRedirect } from "@/lib/redirects";
import { articleHref } from "@/data/news-utils";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

async function find(id: number) {
  const { posts } = await listAllPosts();
  return { posts, post: posts.find((p) => p.id === id) };
}

export async function GET(req: NextRequest, ctx: Ctx) {
  const denied = await guardAdmin(req, "posts");
  if (denied) return denied;
  try {
    const { post } = await find(Number((await ctx.params).id));
    return post ? NextResponse.json({ post }) : NextResponse.json({ error: "Không tìm thấy bài viết." }, { status: 404 });
  } catch (e) {
    return errorJson(e);
  }
}

export async function PUT(req: NextRequest, ctx: Ctx) {
  const auth = await requireAdmin(req, "posts");
  if (auth.res) return auth.res;
  try {
    const id = Number((await ctx.params).id);
    const { posts, post: old } = await find(id);
    if (!old) return NextResponse.json({ error: "Không tìm thấy bài viết." }, { status: 404 });
    const { post, error } = normalizePost(await req.json(), id, old);
    if (!post) return NextResponse.json({ error }, { status: 400 });
    if (posts.some((p) => p.id !== id && p.section === post.section && p.slug === post.slug)) {
      return NextResponse.json({ error: "Đường dẫn (slug) này đã có bài khác dùng trong cùng chuyên mục." }, { status: 409 });
    }
    await savePost(post);
    // Đổi đường dẫn bài đã đăng → tự tạo chuyển hướng 301 từ link cũ sang link mới (giữ SEO)
    const oldHref = articleHref(old);
    const newHref = articleHref(post);
    if (old.published && oldHref !== newHref) {
      await upsertRedirect({ from: oldHref, to: newHref, code: 301, auto: true, note: `Tự tạo khi đổi đường dẫn bài "${post.title}"` });
    }
    await appendLog({ user: auth.session.name, role: auth.session.role, action: "Sửa bài viết", target: post.title + (oldHref !== newHref ? ` (đổi link ${oldHref} → ${newHref})` : "") });
    revalidatePath("/", "layout");
    return NextResponse.json({ post });
  } catch (e) {
    return errorJson(e);
  }
}

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const auth = await requireAdmin(req, "posts");
  if (auth.res) return auth.res;
  try {
    const id = Number((await ctx.params).id);
    const { post } = await find(id);
    if (!post) return NextResponse.json({ error: "Không tìm thấy bài viết." }, { status: 404 });
    await deletePost(id);
    await appendLog({ user: auth.session.name, role: auth.session.role, action: "Xoá bài viết", target: post.title });
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorJson(e);
  }
}
