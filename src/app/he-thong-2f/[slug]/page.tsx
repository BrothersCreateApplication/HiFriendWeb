import type React from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import BookingForm from "@/components/BookingForm";
import BranchFeature, { Star } from "@/components/BranchFeature";
import { CYAN, PINK } from "@/components/BranchInfo";
import ScrollReveal from "@/components/ScrollReveal";
import { doubleDayPromo, type Zone } from "@/data/stores";
import { getStoreBySlugLive, getStores } from "@/lib/site-content";
import { redirectIfRule } from "@/lib/redirects";

// Bố cục theo thiết kế "Cyber" (PDF): thẻ chi nhánh nền họa tiết =F, banner ưu đãi, vé giá giờ.

// Form đặt máy hiện chỉ lưu trên trình duyệt, chưa gửi về Hi Friends.
// Tạm ẩn cho đến khi có kênh nhận đặt chỗ thật.
const SHOW_BOOKING_FORM = false;

// Thứ tự chi nhánh giống trang Hệ thống HF (để nhãn "Chi nhánh 0X" khớp nhau)
const ORDER = ["song-hanh", "hong-lac", "to-hieu", "tinh-lo-10"];

// Mép vé răng cưa hai bên
const TICKET_MASK =
  "radial-gradient(circle 5px at 0 50%, transparent 97%, #000) left / 51% 14px repeat-y, radial-gradient(circle 5px at 100% 50%, transparent 97%, #000) right / 51% 14px repeat-y";
// Vé combo cao hơn nên răng cưa thưa hơn: mỗi răng cách 30px, bán kính 6px (18/11/2026)
const COMBO_MASK =
  "radial-gradient(circle 6px at 0 50%, transparent 97%, #000) left / 51% 30px repeat-y, radial-gradient(circle 6px at 100% 50%, transparent 97%, #000) right / 51% 30px repeat-y";

// Thông tin chi nhánh sửa ở trang admin > Chi nhánh (26/11/2026); trang tự cập nhật sau khi lưu
export async function generateStaticParams() {
  return (await getStores()).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const store = await getStoreBySlugLive(slug);
  if (!store) return {};
  return {
    title: `${store.name} – Bảng giá, cấu hình, địa chỉ`,
    description: `${store.desc} Địa chỉ: ${store.address}.`,
  };
}

const shortPrice = (price: string) => `${(parseInt(price.replace(/\D/g, ""), 10) / 1000).toLocaleString("vi-VN")}K`;

// Dòng phụ trên vé: card đồ họa + màn hình (nếu có cấu hình)
const zoneSubline = (zone: Zone) => {
  if (!zone.specs) return zone.unit ? zone.unit.replace("/giờ", "").replace(/[()]/g, "").trim() : "Giá theo giờ";
  const gpu = zone.specs.find((s) => /RTX/i.test(s));
  const hz = zone.specs.find((s) => /Hz/.test(s))?.match(/\d+Hz/)?.[0];
  return [gpu, hz].filter(Boolean).join(" · ");
};

// Tiêu đề mục đồng bộ với headline chi nhánh (18/11/2026): dấu sao xanh + khung xanh + khung hồng
function SectionTitle({ id, a, b }: { id?: string; a: string; b: string }) {
  return (
    <h2
      id={id}
      className="hf-hl scroll-mt-28 flex flex-wrap items-center gap-x-3 md:gap-x-4 gap-y-2 font-druk font-black uppercase text-white leading-none text-[20px] sm:text-[24px] md:text-[30px]"
    >
      <Star color={CYAN} rot="rotate-[8deg]" />
      <span className="hf-hl-box inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] -rotate-2" style={{ background: CYAN, "--hl-shadow": PINK } as React.CSSProperties}>{a}</span>
      <span className="hf-hl-box inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] whitespace-nowrap rotate-3" style={{ background: PINK, "--hl-shadow": CYAN } as React.CSSProperties}>{b}</span>
    </h2>
  );
}

// Đường kẻ mảnh ngăn cách các mục, giống trang Hệ thống HF (18/11/2026)
function Divider({ className = "" }: { className?: string }) {
  return (
    <div className={`max-w-6xl mx-auto px-5 md:px-8 ${className}`} aria-hidden="true">
      <div className="border-t border-black/15" />
    </div>
  );
}

export default async function StoreDetailPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const store = await getStoreBySlugLive(slug);
  if (!store) {
    await redirectIfRule(`/he-thong-2f/${slug}`);
    return notFound();
  }

  const container = "max-w-6xl mx-auto px-5 md:px-8";

  return (
    <>
      {/* 1. Thẻ chi nhánh */}
      <section className={`${container} pt-6 md:pt-10`}>
        {/* Bố cục giống trang Hệ thống HF (18/11/2026): headline sao + 2 khung, địa chỉ, nhãn chi nhánh, diện tích/sức chứa, 3 nút, ảnh bên phải */}
        <BranchFeature
          store={store}
          index={Math.max(0, ORDER.indexOf(store.slug))}
          headingLevel="h1"
          primaryAction={{ label: "Bảng giá", href: "#bang-gia" }}
          linkPhoto={false}
          showFacts
        />
      </section>

      <Divider className="pt-10 md:pt-14" />

      {/* 2. Banner ưu đãi (ưu đãi chung của hệ thống) */}
      <section className={`${container} pt-10 md:pt-14`}>
        <ScrollReveal variant="up" duration={700}>
          {/* Banner ưu đãi ngày đôi do Fen gửi (18/11/2026), thay khối chữ đen + ảnh cũ; bo góc */}
          <div className="relative w-full aspect-[2000/661] overflow-hidden rounded-[14px] md:rounded-[18px]">
            <Image
              src="/images/hi-friends-uu-dai-ngay-doi-x2-nap.webp"
              alt={`Ưu đãi ngày đôi Hi Friends: X2 giá trị nạp. ${doubleDayPromo.desc}`}
              fill
              sizes="(min-width: 1152px) 1088px, 100vw"
              className="object-cover"
            />
          </div>
        </ScrollReveal>
      </section>

      <Divider className="pt-12 md:pt-16" />

      {/* 3. Cấu hình / giờ chơi */}
      <section className={`${container} pt-12 md:pt-16`}>
        <SectionTitle id="bang-gia" a="Cấu hình" b="Giờ chơi" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 mt-8">
          {store.zones.map((zone, i) => (
            <ScrollReveal key={zone.name} variant="up" delay={i * 60} duration={500}>
              <div
                className="bg-black text-white flex items-center justify-between gap-4 px-7 py-5 min-h-[110px]"
                style={{ WebkitMask: TICKET_MASK, mask: TICKET_MASK }}
              >
                <div className="min-w-0">
                  <h3 className="font-druk font-black italic uppercase text-[20px] md:text-[22px] leading-[1.05]">{zone.name}</h3>
                  <p className="font-suisse italic text-[13px] text-white/70 mt-1">{zoneSubline(zone)}</p>
                </div>
                <p className="font-druk font-black italic text-[40px] md:text-[46px] leading-none whitespace-nowrap">
                  {shortPrice(zone.price)}
                </p>
              </div>
              {zone.specs && (
                <p className="font-suisse text-[13px] text-black/60 mt-2 px-1">{zone.specs.join(" · ")}</p>
              )}
            </ScrollReveal>
          ))}
        </div>
      </section>

      <Divider className="pt-12 md:pt-16" />

      {/* 4. Combo */}
      <section className={`${container} pt-12 md:pt-16`}>
        <SectionTitle a="Combo" b="Tiết kiệm" />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 mt-8">
          {store.combos.map((combo, i) => (
            <ScrollReveal key={combo.title} variant="up" delay={i * 80} duration={500}>
              {/* Thẻ vé đen răng cưa, đồng bộ với bảng Cấu hình/Giờ chơi (18/11/2026) */}
              <div
                className="h-full bg-black text-white px-7 py-6"
                style={{ WebkitMask: COMBO_MASK, mask: COMBO_MASK }}
              >
                <h3 className="font-druk font-black italic uppercase text-[20px] md:text-[22px] leading-[1.05]">{combo.title}</h3>
                {combo.note && <p className="font-suisse italic text-[13px] text-white/70 mt-1">{combo.note}</p>}
                <ul className="mt-4 divide-y divide-white/15">
                  {combo.items.map((item) => (
                    <li key={item.label} className="flex items-baseline justify-between gap-4 py-2.5">
                      <span className="font-suisse text-[15px] text-white/75">{item.label}</span>
                      <span className="font-druk font-black italic text-[22px] md:text-[24px] text-white whitespace-nowrap">{item.price}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <Divider className="pt-12 md:pt-16" />

      {/* 5. Không gian */}
      <section className={`${container} py-12 md:py-16`}>
        <SectionTitle a="Không gian" b={store.shortName} />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mt-8">
          {store.images.map((img, i) => (
            <ScrollReveal key={img.src} variant="up" delay={i * 80} duration={600}>
              <div className="relative w-full overflow-hidden bg-neutral-100 group aspect-[4/3]">
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(min-width: 768px) 25vw, 50vw"
                  className="object-cover transition-all duration-700 group-hover:scale-105"
                />
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <Divider className="pb-4 md:pb-6" />

      {/* Form đặt máy (tạm ẩn) */}
      {SHOW_BOOKING_FORM && (
        <section id="dat-may" className={`${container} pb-12 md:pb-16`}>
          <SectionTitle a="Đặt máy" b="Trực tuyến" />
          <div className="max-w-2xl mt-8">
            <BookingForm zones={store.zones.map((z) => ({ zone: z.name, price: z.price }))} storeName={store.shortName} />
          </div>
        </section>
      )}

    </>
  );
}
