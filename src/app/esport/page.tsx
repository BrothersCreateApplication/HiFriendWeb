import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import BrandMarquee from "@/components/BrandMarquee";
import { CYAN, PINK } from "@/components/BranchInfo";
import MemberCard from "@/components/esport/MemberCard";
import MomentsGallery from "@/components/esport/MomentsGallery";
import { NewsCard } from "@/components/news/NewsParts";
import { Star } from "@/components/BranchFeature";
import { FCO_FANPAGE, fcoHistory, fcoMembers, fcoMoments, fcoTeam, stripFill, visibleBio } from "@/data/fcoTeam";
import { cards } from "@/data/news";
import { getLiveSection } from "@/lib/posts-store";
import { serializeJsonLd } from "@/lib/safe-json";

// Trang showcase đội Hi Friends FC Online (11/11/2026).
// Danh sách bài Esport chuyển sang /tin-tuc/esport. Bản danh sách cũ: _backup-2026-11-11/esport-list/page.tsx.bak.

export const metadata: Metadata = {
  title: "Hi Friends FC Online – Đội Esport của Hi Friends Gaming",
  description:
    "Hi Friends FC Online (Hi Friends FCO): đội Esport FC Online của Hi Friends Gaming, Top 8 vòng loại và góp mặt Swiss Stage FVPL Summer 2026 với Vanthe, CT05, Maddison, Jugend.",
  alternates: { canonical: "/esport" },
  openGraph: {
    type: "website",
    url: "/esport",
    title: "Hi Friends FC Online – Đội Esport của Hi Friends Gaming",
    description: "Đội Esport bộ môn FC Online của Hi Friends Gaming: đội hình, tuyển thủ và khoảnh khắc thi đấu.",
    images: [{ url: fcoTeam.heroImage, alt: fcoTeam.heroAlt }],
  },
};

const members = fcoMembers.filter((m) => m.published);
const SOLO_SLUG = "solo-cung-tuyen-thu-fc-online-jugend-hi-friends-tinh-lo-10";
// Bài viết Esport: 3 bài chọn sẵn; bài nào bị ẩn/xoá ở admin thì lấy bài Esport mới nhất bù vào.
async function getActivities() {
  const esportNews = await getLiveSection("esport");
  const picked = [
    ...esportNews.filter((n) => n.slug === SOLO_SLUG),
    ...esportNews.filter((n) => ["hi-friends-fc-online-doi-esport", "huong-dan-luyen-fc-online-cho-nguoi-moi"].includes(n.slug)),
  ];
  return [...picked, ...esportNews.filter((n) => !picked.includes(n))].slice(0, 3);
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SportsTeam",
  name: fcoTeam.name,
  alternateName: fcoTeam.shortName,
  sport: fcoTeam.sport,
  url: "/esport",
  sameAs: [FCO_FANPAGE],
  parentOrganization: { "@type": "Organization", name: "Hi Friends Gaming" },
  athlete: members.map((m) => ({ "@type": "Person", name: m.showRealName && m.realName ? m.realName : m.ign, alternateName: m.ign })),
};

// Tiêu đề đồng bộ với trang Hệ thống HF và chi tiết chi nhánh: sao xanh + khung xanh + khung hồng (19/11/2026)
function EsTitle({ a, b, more }: { a: string; b: string; more?: { label: string; href: string } }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-8 md:mb-12">
      <h2 className="hf-hl flex flex-wrap items-center gap-x-3 md:gap-x-4 gap-y-2 font-druk font-black uppercase text-white leading-none text-[20px] sm:text-[24px] md:text-[30px]">
        <Star color={CYAN} rot="rotate-[8deg]" />
        <span className="hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] -rotate-2" style={{ background: CYAN }}>{a}</span>
        <span className="hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] whitespace-nowrap rotate-3" style={{ background: PINK }}>{b}</span>
      </h2>
      {more && (
        <Link href={more.href} className="font-suisse font-bold uppercase text-[12px] md:text-[13px] tracking-[0.12em] text-black hover:text-[#e92a90] transition-colors">
          {more.label} →
        </Link>
      )}
    </div>
  );
}

export const revalidate = 60;

export default async function EsportPage() {
  const activities = await getActivities();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />

      {/* Hero: ảnh cả đội */}
      {/* Bỏ cụm chữ và lớp phủ tối trên ảnh (19/11/2026); giữ h1 ẩn cho Google. Khung theo tỉ lệ ảnh 2:1 để thấy trọn ảnh */}
      <section className="relative overflow-hidden bg-white aspect-[2/1] [mask-image:linear-gradient(to_bottom,#000_55%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,#000_55%,transparent_100%)]">
        <Image src={fcoTeam.heroImage} alt={fcoTeam.heroAlt} fill preload sizes="100vw" className="object-cover object-top" />
        {/* Chân mờ dần thành trong suốt (mask) và mục bên dưới kéo lên sát, để ảnh nối liền với phần About (19/11/2026) */}
        <h1 className="sr-only">Hi Friends FC Online – Đội Esport của Hi Friends Gaming</h1>
      </section>

      {/* Giới thiệu đội */}
      <section className="relative max-w-6xl mx-auto px-5 md:px-8 -mt-[calc(8vw-50px)] pb-14 md:pb-20 grid gap-10 lg:grid-cols-[1.2fr_1fr] items-start">
        <div>
          <EsTitle a="About" b="Hi Friends Esports" />
          {fcoTeam.intro.map((p, i) => (
            <p key={i} className={`font-suisse leading-[1.7] ${i === 0 ? "text-[17px] md:text-[19px] text-black/80" : "text-[16px] md:text-[17px] text-black/70 mt-4"}`}>
              {p}
            </p>
          ))}
          {/* Đoạn "Đội đặt tại Hi Friends Gaming Tô Hiệu…" đã xoá theo yêu cầu (18/11/2026) */}
        </div>
        {/* Ô thông tin (bộ môn, giải đấu, thành tích, sân nhà) đổi thành logo Hi Friends Gaming (17/11/2026) */}
        <div className="flex items-center justify-center self-stretch">
          <Image
            src="/images/logo-hi-friends-gaming.png"
            alt="Logo Hi Friends Gaming"
            width={1600}
            height={500}
            sizes="(min-width: 1024px) 420px, 80vw"
            className="w-full max-w-[420px] h-auto"
          />
        </div>
      </section>

      {/* Dãy băng xanh chéo đè lên mép đen của phần Đội hình (19/11/2026). Nền phía sau chia trắng/đen theo đúng góc nghiêng của dãy băng nên không lộ phần đen thừa */}
      <div className="relative z-10 [overflow-x:clip] py-8 md:py-10" style={{ background: "linear-gradient(178deg, #fff 50%, #000 calc(50% + 1px))" }} aria-hidden="true">
        <div className="-rotate-2 scale-x-[1.06] origin-center">
          <BrandMarquee bgColor="bg-[#23c3f3]" />
        </div>
      </div>

      {/* Thành viên */}
      <section className="bg-black text-white py-14 md:py-20">
        <div className="max-w-6xl mx-auto px-5 md:px-8">
          <EsTitle a="Đội hình" b="FVPL Summer 2026" />
          <div className="grid gap-x-6 gap-y-12 md:gap-x-8 sm:grid-cols-2 lg:grid-cols-4 items-start">
            {members.map((m, i) => (
              <MemberCard
                key={m.slug}
                index={i}
                ign={m.ign}
                realName={m.showRealName ? m.realName : undefined}
                role={m.role}
                bio={visibleBio(m)}
                portrait={m.portrait}
                portraitAlt={m.portraitAlt}
                photos={m.photos}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Dãy băng thứ hai ở mép dưới phần Đội hình: màu hồng, nghiêng ngược chiều dãy trên; nền sau chia đen/trắng theo góc nghiêng (19/11/2026) */}
      <div className="relative z-10 [overflow-x:clip] py-8 md:py-10" style={{ background: "linear-gradient(182deg, #000 50%, #fff calc(50% + 1px))" }} aria-hidden="true">
        <div className="rotate-2 scale-x-[1.06] origin-center">
          <BrandMarquee bgColor="bg-[#e92a90]" />
        </div>
      </div>

      {/* Khoảnh khắc */}
      <section className="max-w-6xl mx-auto px-5 md:px-8 py-14 md:py-20">
        <EsTitle a="Khoảnh khắc" b="Thi đấu" />
        <MomentsGallery items={fcoMoments} />
      </section>

      {/* Lịch sử thi đấu và hoạt động */}
      <section className="max-w-6xl mx-auto px-5 md:px-8 pb-14 md:pb-20">
        <EsTitle a="Lịch sử" b="Thi đấu & hoạt động" />
        <ol className="border-l-2 border-black/10 ml-2 space-y-8">
          {fcoHistory.map((h) => (
            <li key={h.date + h.title} className="relative pl-6 md:pl-8">
              <span className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full" style={{ background: PINK }} aria-hidden="true" />
              <p className="font-suisse font-bold uppercase text-[12px] tracking-[0.12em]" style={{ color: PINK }}>{h.date}</p>
              <h3 className="font-suisse font-bold uppercase text-[18px] md:text-[21px] text-black mt-1">
                {h.href ? (
                  <Link href={h.href} className="hover:text-[#e92a90] transition-colors">{h.title}</Link>
                ) : (
                  h.title
                )}
              </h3>
              <p className="font-suisse text-[15px] md:text-[16px] leading-[1.6] text-black/70 mt-2 max-w-3xl">{stripFill(h.detail)}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Bài viết Esport */}
      {activities.length > 0 && (
        <section className="max-w-6xl mx-auto px-5 md:px-8 pb-14 md:pb-20">
          <EsTitle a="Bài viết" b="Esport" more={{ label: "Xem thêm", href: "/tin-tuc/esport" }} />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 lg:gap-x-9 gap-y-10">
            {cards(activities).map((a) => (
              <NewsCard key={a.id} item={a} />
            ))}
          </div>
        </section>
      )}

      {/* Khối "Theo dõi Hi Friends FCO" đã xoá theo yêu cầu (18/11/2026) */}

      {/* Dãy băng xanh đã bỏ (17/11/2026), giữ một dãy băng hồng như trang Hệ thống HF */}
      <BrandMarquee bgColor="bg-[#e92a90]" />
    </>
  );
}
