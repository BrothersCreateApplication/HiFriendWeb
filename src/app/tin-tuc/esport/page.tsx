import type { Metadata } from "next";
import BrandMarquee from "@/components/BrandMarquee";
import NewsGrid from "@/components/news/NewsGrid";
import { NewsTabs, SectionTitle } from "@/components/news/NewsParts";
import { cards, newsTabs } from "@/data/news";
import { getLiveSection } from "@/lib/posts-store";

// Danh sách bài chuyên mục Esport (chuyển từ /esport sang đây ngày 11/11/2026; /esport giờ là trang đội Hi Friends FCO).

export const metadata: Metadata = {
  title: "Tin Esport – Sự kiện, kiến thức game | Hi Friends Gaming",
  description:
    "Tin Esport từ Hi Friends Gaming: sự kiện FC Online, đội Hi Friends FCO, khu chơi FPS chuẩn thi đấu và kiến thức chơi game tại TP.HCM.",
  alternates: { canonical: "/tin-tuc/esport" },
};

export const revalidate = 60;

export default async function TinTucEsportPage() {
  const esportNews = await getLiveSection("esport");
  return (
    <>
      <h1 className="sr-only">Tin Esport – Hi Friends Gaming</h1>
      <NewsTabs tabs={newsTabs("esport")} />

      <section className="max-w-6xl mx-auto px-5 md:px-8 py-10 md:py-14">
        {/* Tiêu đề mục còn thiếu, thêm cho đồng bộ với các mục khác (19/11/2026) */}
        <SectionTitle title="Esport" />
        <NewsGrid items={cards(esportNews)} />
      </section>

      <BrandMarquee bgColor="bg-[#e92a90]" />
    </>
  );
}
