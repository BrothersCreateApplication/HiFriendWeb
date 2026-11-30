import { Fragment, type ReactNode } from "react";
import HeroSection from "@/components/HeroSection";
import GallerySection from "@/components/GallerySection";
import PartnersStrategicSection from "@/components/PartnersStrategicSection";
import ContactSection from "@/components/ContactSection";
import { HomeStyles, Statement, BranchCards, ExperienceCards, WhyHiFriends } from "@/components/home/HomeBlocks";
import { getHome, getStores } from "@/lib/site-content";
import type { HomeSectionKey } from "@/lib/site-types";

// Trang chủ cũ + các khối mới giữ lại (20/11/2026).
// Khối chi nhánh cũ (BranchSection) và Trải nghiệm cũ (ExperienceSection) được thay bằng BranchCards / ExperienceCards.
// Bản trước: page.tsx.bak-trang-chu-cu (trang cũ), page.tsx.bak-trang-chu-moi (bố cục mới toàn trang)
// 26/11/2026: ảnh banner đầu trang, thứ tự và bật/tắt các khối sửa ở trang admin > Trang chủ.
export default async function Home() {
  const [home, stores] = await Promise.all([getHome(), getStores()]);
  const blocks: Record<HomeSectionKey, ReactNode> = {
    statement: <Statement />,
    branches: <BranchCards stores={stores} />,
    experience: <ExperienceCards />,
    gallery: <GallerySection />,
    why: <WhyHiFriends />,
    partners: <PartnersStrategicSection />,
    contact: <ContactSection />,
  };
  return (
    <>
      <HomeStyles />
      <HeroSection slides={home.slides} />
      <div id="brand-marquee" />
      {home.sections.filter((s) => s.visible && blocks[s.key]).map((s) => (
        <Fragment key={s.key}>{blocks[s.key]}</Fragment>
      ))}
    </>
  );
}
