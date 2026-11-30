// Hàm nhỏ dùng được ở client mà không kéo theo toàn bộ nội dung bài viết.

export const articleHref = (n: { section: string; slug: string }) => `/${n.section}/${n.slug}`;

export function formatDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}
