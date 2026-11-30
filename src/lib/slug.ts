// Dùng được cả ở trình duyệt lẫn máy chủ.

/** "Solo cùng tuyển thủ" → "solo-cung-tuyen-thu" */
export function slugify(text: string) {
  return text
    .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90).replace(/-+$/, "");
}
