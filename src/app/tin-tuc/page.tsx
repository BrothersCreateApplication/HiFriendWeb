import type { Metadata } from "next";
import BrandMarquee from "@/components/BrandMarquee";
import NewsCarousel from "@/components/news/NewsCarousel";
import NewsGrid from "@/components/news/NewsGrid";
import { NewsTabs, OverlayCard, SectionTitle } from "@/components/news/NewsParts";
import { cards, newsTabs } from "@/data/news";
import { getLiveSection } from "@/lib/posts-store";

// Bố cục theo thiết kế "Cyber" – trang chủ tin tức (PDF trang 3).
// Bản cũ (nút "AI cập nhật", form đăng ký bản tin) lưu ở _backup-2026-11-11/tin-tuc-page.tsx.bak.
// Lọc theo tab: /tin-tuc = Khám phá (tất cả), ?muc=noi-bat = chỉ Tin nổi bật, ?muc=moi-nhat = chỉ Tin mới nhất.

export const metadata: Metadata = {
  title: "Tin tức – Sự kiện, ưu đãi & chi nhánh | Hi Friends Gaming",
  description: "Tin nổi bật, ưu đãi Double Day, thông tin 4 chi nhánh và hoạt động mới nhất của Hi Friends Gaming tại TP.HCM.",
  alternates: { canonical: "/tin-tuc" },
};

export default async function TinTucPage({ searchParams }: { searchParams: Promise<{ muc?: string | string[] }> }) {
  const [tinTucNews, esportNews] = await Promise.all([getLiveSection("tin-tuc"), getLiveSection("esport")]);
  // Tin nổi bật: các bài featured theo thứ tự (Double Day, Tỉnh Lộ 10, 4 chi nhánh) — bật/tắt ở trang admin
  const highlights = tinTucNews.filter((n) => n.featured).slice(0, 3);
  const latest = tinTucNews.filter((n) => !highlights.includes(n));
  const { muc } = await searchParams;
  const tab = muc === "noi-bat" ? "noi-bat" : muc === "moi-nhat" ? "moi-nhat" : "kham-pha";
  const showHighlights = tab !== "moi-nhat" && highlights.length > 0;

  return (
    <>
      <h1 className="sr-only">Tin tức – Sự kiện Hi Friends Gaming</h1>
      <NewsTabs tabs={newsTabs(tab)} />

      {showHighlights && (
        <section className={`max-w-6xl mx-auto px-5 md:px-8 pt-10 md:pt-14 ${tab === "noi-bat" ? "pb-16 md:pb-24" : ""}`}>
          <SectionTitle id="tin-noi-bat" title="Tin nổi bật" />
          <div className="grid lg:grid-cols-2 gap-4 md:gap-5">
            <OverlayCard item={cards(highlights)[0]} large preload />
            <div className="grid gap-4 md:gap-5">
              {cards(highlights.slice(1)).map((item) => (
                <OverlayCard key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {tab === "moi-nhat" && (
        // Chỉ xem Tin mới nhất: hiện dạng lưới để xem hết bài, không cần kéo carousel
        <section className="max-w-6xl mx-auto px-5 md:px-8 pt-10 md:pt-14 pb-16 md:pb-24">
          <SectionTitle id="tin-moi-nhat" title="Tin mới nhất" />
          <NewsGrid items={cards(latest)} />
        </section>
      )}

      {tab === "kham-pha" && (
        <>
          <section className="max-w-6xl mx-auto px-5 md:px-8 pt-16 md:pt-24">
            <SectionTitle id="tin-moi-nhat" title="Tin mới nhất" />
            <NewsCarousel items={cards(latest)} label="Tin mới nhất" />
          </section>

          <section className="max-w-6xl mx-auto px-5 md:px-8 pt-16 md:pt-24 pb-16 md:pb-24">
            <SectionTitle title="Esport" more={{ label: "Xem thêm", href: "/tin-tuc/esport" }} />
            <NewsCarousel items={cards(esportNews.slice(0, 3))} label="Esport" />
          </section>
        </>
      )}

      <BrandMarquee bgColor="bg-[#e92a90]" />
    </>
  );
}
