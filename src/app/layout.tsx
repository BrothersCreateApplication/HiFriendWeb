import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AdminWrapper from "@/components/AdminWrapper";
import AdminToolbar from "@/components/AdminToolbar";
import FirstTouch from "@/components/FirstTouch";
import HideOnAdmin from "@/components/HideOnAdmin";
import NoticeBar from "@/components/NoticeBar";
import Tracking from "@/components/Tracking";
import { getDoc } from "@/lib/site-store";
import { getNotices, getSiteInfo, getStores } from "@/lib/site-content";
import type { MenuDoc } from "@/lib/site-types";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext", "vietnamese"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-body",
  display: "swap",
});

// Tiêu đề, mô tả, ảnh chia sẻ mặc định: sửa ở trang admin > Thông tin website (26/11/2026)
export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteInfo();
  return {
    title: site.seoTitle,
    description: site.seoDescription,
    ...(site.ogImage ? { openGraph: { images: [site.ogImage] } } : {}),
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Nội dung sửa ở trang admin (Thông tin website, Menu, Thông báo, Chi nhánh). Chưa sửa thì Header/Footer dùng mặc định trong code.
  const [site, menu, notices, branchDoc] = await Promise.all([getSiteInfo(), getDoc<MenuDoc>("menu"), getNotices(), getDoc("branches")]);
  const stores = branchDoc ? await getStores() : null;
  const headerLinks = menu?.header?.filter((l) => !l.hidden).map(({ label, href }) => ({ label, href }));
  return (
    <html
      lang="vi"
      className={`${inter.variable} h-full`}
    >
      <body suppressHydrationWarning>
        <div className="min-h-full flex flex-col bg-white text-black antialiased overflow-x-clip font-suisse">
          <AdminWrapper>
            {/* Trang quản trị /admin có khung riêng: ẩn header, footer, thanh sửa nhanh của web (26/11/2026) */}
            <HideOnAdmin>
              <NoticeBar notices={notices} />
              <Header links={headerLinks} hotline={site.hotline} hotlineDisplay={site.hotlineDisplay} />
            </HideOnAdmin>
            <main className="flex-1">
              {children}
            </main>
            <HideOnAdmin>
              <Footer
                columns={menu?.footer}
                branchNames={stores ? stores.map((s) => `HF ${s.shortName}`) : undefined}
                copyright={site.copyright}
              />
              <AdminToolbar />
              <Tracking ga4={site.ga4} fbPixel={site.fbPixel} />
            </HideOnAdmin>
            <FirstTouch />
          </AdminWrapper>
        </div>
      </body>
    </html>
  );
}
