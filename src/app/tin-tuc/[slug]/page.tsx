import { notFound } from "next/navigation";
import ArticleView, { articleMetadata } from "@/components/news/ArticleView";
import { getArticle } from "@/data/news";
import { getLivePosts, getLiveSection } from "@/lib/posts-store";
import { redirectIfRule } from "@/lib/redirects";

// Bài lấy từ kho bài của trang admin (26/11/2026). Bài mới đăng mở được ngay, không cần build lại.
export const revalidate = 60;

export async function generateStaticParams() {
  return (await getLiveSection("tin-tuc")).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const a = getArticle("tin-tuc", slug, await getLivePosts());
  return a ? articleMetadata(a) : {};
}

export default async function TinTucArticlePage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const all = await getLivePosts();
  const a = getArticle("tin-tuc", slug, all);
  if (!a) {
    // Bài đổi đường dẫn / đã xoá: chuyển hướng theo rule ở admin > Chuyển hướng 301
    await redirectIfRule(`/tin-tuc/${slug}`);
    notFound();
  }
  return <ArticleView item={a} all={all} />;
}
