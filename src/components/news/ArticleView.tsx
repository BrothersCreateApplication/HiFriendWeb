import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import BrandMarquee from "@/components/BrandMarquee";
import { CYAN, PINK } from "@/components/BranchInfo";
import { Star } from "@/components/BranchFeature";
import { articleHref, cards, formatDate, internalLinks, news, relatedArticles, type Article } from "@/data/news";
import Markdown, { outline } from "./Markdown";
import NewsCarousel from "./NewsCarousel";
import { SectionTitle } from "./NewsParts";
import { serializeJsonLd } from "@/lib/safe-json";

// Bố cục theo thiết kế "Cyber" – trang chi tiết tin (PDF trang 5):
// hero đen chữ NEWS/ESPORT, thân 3 cột (khối ưu đãi dọc · nội dung · danh sách tin), marquee cyan, Tin liên quan.
// Bản trước lưu ở _backup-2026-11-11/ArticleView-v1.tsx.bak.

const AUTHOR = "Hi Friends Gaming";
const DOUBLE_DAY_SLUG = "double-day-x2-gia-tri-nap-hi-friends";
const SECTION_INFO = {
  "tin-tuc": { label: "Tin tức", href: "/tin-tuc", hero: "News" },
  esport: { label: "Esport", href: "/tin-tuc/esport", hero: "Esport" },
} as const;

/** Metadata SEO cho trang chi tiết bài viết. */
export function articleMetadata(a: Article): Metadata {
  const url = articleHref(a);
  return {
    title: a.seoTitle,
    description: a.desc,
    keywords: a.keywords.split(/[,;]/).map((k) => k.replace(/^\s*phụ:\s*/, "").trim()).filter(Boolean),
    authors: [{ name: AUTHOR }],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: a.seoTitle,
      description: a.desc,
      siteName: "Hi Friends Gaming",
      locale: "vi_VN",
      publishedTime: a.date,
      authors: [AUTHOR],
      images: [{ url: a.image, alt: a.imageAlt }],
    },
    twitter: { card: "summary_large_image", title: a.seoTitle, description: a.desc, images: [a.image] },
  };
}

/** Khối "quảng cáo" dọc cột trái: ưu đãi thật Double Day X2. */
function PromoCard({ item }: { item: Article }) {
  const onDoubleDay = item.slug === DOUBLE_DAY_SLUG;
  const href = onDoubleDay ? "/he-thong-2f" : `/tin-tuc/${DOUBLE_DAY_SLUG}`;
  return (
    <Link
      href={href}
      aria-label={onDoubleDay ? "Xem 4 chi nhánh áp dụng Double Day" : "Ưu đãi Double Day: X2 giá trị nạp"}
      className="group relative block overflow-hidden rounded-[10px]"
    >
      {/* Ảnh quảng cáo Double Day X2 giá trị nạp (19/11/2026) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/hi-friends-ads-double-day-x2-nap-doc.webp"
        alt="Double Day: X2 giá trị nạp vào ngày đôi mỗi tháng tại Hi Friends"
        width={513}
        height={1000}
        loading="lazy"
        className="no-round block w-full h-auto transition-transform duration-500 group-hover:scale-[1.03]"
      />
      {/* Hiệu ứng bling bling: vệt sáng lướt qua + các ngôi sao lấp lánh (19/11/2026) */}
      <span className="hf-ads-shine pointer-events-none absolute inset-0" aria-hidden="true" />
      {SPARKLES.map((sp, k) => (
        <svg
          key={k}
          viewBox="0 0 24 24"
          className="hf-ads-sparkle pointer-events-none absolute"
          style={{ left: sp.x, top: sp.y, width: sp.s, height: sp.s, animationDelay: sp.d }}
          aria-hidden="true"
        >
          <path d="M12 0C12.8 7.2 16.8 11.2 24 12C16.8 12.8 12.8 16.8 12 24C11.2 16.8 7.2 12.8 0 12C7.2 11.2 11.2 7.2 12 0Z" fill="#fff" />
        </svg>
      ))}
    </Link>
  );
}

const SPARKLES = [
  { x: "12%", y: "18%", s: 18, d: "0s" },
  { x: "78%", y: "12%", s: 14, d: "0.7s" },
  { x: "84%", y: "36%", s: 20, d: "1.4s" },
  { x: "8%", y: "52%", s: 14, d: "0.4s" },
  { x: "70%", y: "62%", s: 16, d: "1.1s" },
  { x: "20%", y: "86%", s: 18, d: "1.8s" },
  { x: "82%", y: "88%", s: 12, d: "0.9s" },
];

/** Cột phải: breadcrumb + 5 tin mới cùng chuyên mục. */
function SideList({ item, all }: { item: Article; all: Article[] }) {
  const section = SECTION_INFO[item.section];
  const others = all.filter((n) => n.section === item.section && n.id !== item.id).sort((a, b) => a.order - b.order).slice(0, 5);
  return (
    <div className="font-suisse">
      <nav aria-label="Breadcrumb" className="hidden lg:block text-[11px] leading-[1.5] text-black/50">
        <ol className="flex flex-wrap gap-x-1">
          <li><Link href="/" className="hover:text-black">Trang chủ</Link> &gt;</li>
          <li><Link href={section.href} className="hover:text-black">{section.label}</Link> &gt;</li>
          <li className="text-black/70 line-clamp-2">{item.cardTitle}</li>
        </ol>
      </nav>
      <p className="lg:hidden font-bold uppercase text-[13px] tracking-[0.1em] text-black mb-2">{section.label} khác</p>
      <ul className="lg:mt-4 border-t border-black/15 lg:border-t-0">
        {others.map((n) => (
          <li key={n.id} className="border-b border-black/15">
            <Link href={articleHref(n)} className="block py-3 group">
              <span className="block text-[13px] lg:text-[12px] leading-[1.45] text-black/80 group-hover:text-[#e92a90] transition-colors">{n.cardTitle}</span>
              <span className="block text-[11px] text-black/40 mt-1">{formatDate(n.date)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Trang chi tiết bài viết (Tin tức / Esport). */
export default function ArticleView({ item, all = news }: { item: Article; all?: Article[] }) {
  const section = SECTION_INFO[item.section];
  const related = relatedArticles(item, 6, all);
  const links = internalLinks(item, all);
  const { toc, faq } = outline(item.body);
  const faqLd =
    faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }
      : null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: item.title,
    description: item.desc,
    datePublished: item.date,
    dateModified: item.date,
    image: [item.image],
    mainEntityOfPage: articleHref(item),
    author: { "@type": "Organization", name: AUTHOR },
    publisher: { "@type": "Organization", name: AUTHOR },
  };

  const cover = (
    <figure className="!my-10">
      <div className="relative w-full aspect-video overflow-hidden bg-black">
        <Image src={item.image} alt={item.imageAlt} fill sizes="(min-width: 1024px) 640px, 100vw" className="object-cover" />
      </div>
    </figure>
  );

  return (
    <div className="hf-goc-vuong">{/* Trang bài viết: mọi ảnh góc vuông (19/11/2026) */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqLd) }} />}

      {/* Bài ưu đãi Double Day: thay hero chữ NEWS bằng ảnh banner X2 giá trị nạp (19/11/2026) */}
      {item.slug === DOUBLE_DAY_SLUG ? (
        <section className="relative w-full aspect-[2000/661] bg-[#7fd3f5]" aria-label={`${section.label} – ${item.category}`}>
          <Image
            src="/images/hi-friends-banner-uu-dai-ngay-doi-x2-nap.webp"
            alt="Ưu đãi ngày đôi: nhân đôi giá trị nạp vào ngày đôi mỗi tháng tại Hi Friends"
            fill
            preload
            sizes="100vw"
            className="no-round object-cover"
          />
        </section>
      ) : (
        <>
      {/* Hero: chữ NEWS / ESPORT trang trí (không phải heading) */}
      <section className="relative overflow-hidden bg-black text-white" aria-label={`${section.label} – ${item.category}`}>
        <Image src={item.image} alt="" fill preload sizes="100vw" className="object-cover scale-110 blur-[6px] opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-black/50" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-5 md:px-8 lg:px-12 py-10 md:py-12 grid md:grid-cols-[1fr_auto] gap-8 items-center min-h-[220px] md:min-h-[260px]">
          <div className="max-w-[640px]">
            <p
              aria-hidden="true"
              className="font-druk font-black italic uppercase leading-[0.85] tracking-[-0.02em]"
              style={{ fontSize: "clamp(64px, 11vw, 150px)" }}
            >
              {section.hero}
            </p>
            <div className="mt-4 flex items-center gap-3 font-suisse text-[11px] md:text-[12px] uppercase tracking-[0.1em] text-white/80">
              <span className="flex-shrink-0">{item.category}</span>
              <span className="h-px flex-1 bg-white/70" aria-hidden="true" />
              <time dateTime={item.date} className="flex-shrink-0">{formatDate(item.date)}</time>
            </div>
          </div>
          <div className="hidden md:block relative w-[260px] lg:w-[320px] aspect-video overflow-hidden ring-1 ring-white/15">
            <Image src={item.image} alt="" fill sizes="320px" className="object-cover" />
          </div>
        </div>
      </section>
        </>
      )}

      {/* Thân 3 cột: quảng cáo + bài viết + mục lục */}
      <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-12 pt-10 md:pt-12 pb-16 md:pb-20 grid gap-10 lg:grid-cols-[150px_1fr_320px] lg:gap-12">
        <aside className="hidden lg:block" aria-label="Ưu đãi">
          <div className="sticky top-28">
            <PromoCard item={item} />
          </div>
        </aside>

        <article className="min-w-0">
          <nav aria-label="Breadcrumb" className="md:hidden font-suisse text-[11px] uppercase tracking-[0.06em] text-black/50 mb-3">
            <Link href="/" className="hover:text-black">Trang chủ</Link> &gt; <Link href={section.href} className="hover:text-black">{section.label}</Link> &gt; {item.category}
          </nav>
          <h1 className="font-suisse font-black uppercase text-[#23c3f3] text-[30px] md:text-[44px] lg:text-[58px] tracking-[-0.01em] text-pretty" style={{ lineHeight: 1.35 }}>
            {/* Số dính với chữ đứng trước (vd "Lộ 10"), không bị rớt xuống dòng riêng; bỏ dấu ":" trên tiêu đề hiển thị (19/11/2026) */}
            {item.title.replace(/\s*:\s*/g, " ").replace(/ (?=\d)/g, "\u00a0")}
          </h1>
          <p className="font-suisse text-[12px] text-black/45 mt-3">
            {AUTHOR} · <time dateTime={item.date}>{formatDate(item.date)}</time>
          </p>
          <div className="h-px bg-black/20 mt-5 mb-8" aria-hidden="true" />

          {toc.length > 2 && (
            <nav aria-labelledby="muc-luc" className="lg:hidden mb-10 bg-[#fafafa] px-5 py-4">
              <p id="muc-luc" className="font-suisse font-bold uppercase text-[12px] tracking-[0.12em] text-black">Nội dung bài viết</p>
              <ol className="mt-3 space-y-1.5 list-decimal pl-5 font-suisse text-[14px] leading-[1.45] text-black/75 marker:text-black/40">
                {toc.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className="hover:text-[#e92a90] transition-colors">{h.text}</a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <Markdown source={item.body} insert={{ after: 3, node: cover }} />

          {links.length > 0 && (
            <aside className="mt-12 border-t border-black/15 pt-5" aria-labelledby="xem-them">
              <p id="xem-them" className="font-suisse font-bold uppercase text-[13px] tracking-[0.12em] text-black">Xem thêm</p>
              <ul className="mt-3 space-y-2">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="group inline-flex items-start gap-2.5 font-suisse font-semibold text-[15px] text-black hover:text-[#e92a90] transition-colors">
                      <span className="mt-[3px] inline-flex text-[13px] flex-shrink-0"><Star color={PINK} rot="-rotate-[8deg]" /></span>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </article>

        {/* Cột phải: mục lục bài viết, trượt theo khi cuộn (thay cho danh sách bài cùng chuyên mục, 19/11/2026) */}
        <aside className="hidden lg:block" aria-label="Mục lục">
          <div className="sticky top-28">
            {toc.length > 2 && (
              <nav aria-labelledby="muc-luc-ben" className="bg-[#fafafa] px-6 py-6">
                <p id="muc-luc-ben" className="font-suisse font-bold uppercase text-[13px] tracking-[0.12em] text-black pb-3 border-b border-black/15">Nội dung bài viết</p>
                <ol className="mt-1 list-decimal pl-5 font-suisse text-[15px] leading-[1.45] text-black/75 marker:text-black/40">
                  {toc.map((h) => (
                    <li key={h.id} className="py-2.5 border-b border-black/10 last:border-b-0">
                      <a href={`#${h.id}`} className="hover:text-[#e92a90] transition-colors">{h.text}</a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="max-w-6xl mx-auto px-5 md:px-8 pt-12 md:pt-16 pb-16 md:pb-24">
          <SectionTitle title="Tin liên quan" center />
          <NewsCarousel items={cards(related)} label="Tin liên quan" />
        </section>
      )}

      {/* Dãy băng chuyển xuống dưới mục Tin liên quan (20/11/2026) */}
      <BrandMarquee bgColor="bg-[#23c3f3]" />
    </div>
  );
}
