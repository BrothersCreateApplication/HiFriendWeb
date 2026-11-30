import { notFound } from "next/navigation";
import { redirectIfRule } from "@/lib/redirects";

// Mọi đường dẫn không có trang (26/11/2026): nếu có rule ở trang admin > Chuyển hướng 301 thì chuyển, không thì báo 404.
export const dynamic = "force-dynamic";

export default async function MissingPage(props: { params: Promise<{ missing: string[] }> }) {
  const { missing } = await props.params;
  await redirectIfRule("/" + missing.map((s) => decodeURIComponent(s)).join("/"));
  notFound();
}
