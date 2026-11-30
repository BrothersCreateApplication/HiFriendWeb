import Image from "next/image";
import { getPages } from "@/lib/site-content";
import { STORY_BLOCKS } from "@/data/page-defaults";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import BrandMarquee from "@/components/BrandMarquee";
import ScrollReveal from "@/components/ScrollReveal";
import SloganKetNoi from "@/components/SloganKetNoi";
import AboutToc from "@/components/AboutToc";
import { Star } from "@/components/BranchFeature";
import TimelineMilestones from "@/components/TimelineMilestones";
import { aboutImages } from "@/data/aboutImages";

// Bố cục theo thiết kế "About Us" (PDF Cyber 1): hero đen, mục lục, dải chạy, tiêu đề vạch hồng.
const PINK = "#e92a90";
const CYAN = "#23c3f3";

const toc = [
  { id: "ve-hi-friends", label: "Về Hi Friends Gaming" },
  { id: "cau-chuyen", label: "Câu chuyện thương hiệu" },
  { id: "hanh-trinh", label: "Hành trình phát triển" },
  { id: "gia-tri", label: "Giá trị Hi Friends theo đuổi" },
  { id: "he-thong", label: "Hệ thống Hi Friends" },
];

const storyBlocks = STORY_BLOCKS; // nội dung gốc ở src/data/page-defaults.ts

// Chỉ ghi thời gian mở cửa đón khách, không kèm mô tả (theo bảng "Thông tin Hi Friends Brand")
const milestones = [
  { date: "08/2023", branch: "Hi Friends Hồng Lạc" },
  { date: "08/2024", branch: "Hi Friends Tô Hiệu" },
  { date: "07/2025", branch: "Hi Friends Song Hành" },
  { date: "09/2026", branch: "Hi Friends Tỉnh Lộ 10" },
];

const values = [
  {
    title: "Thấu Hiểu Chạm Đến",
    desc: "Đối đãi như những người bạn đến thăm nhà, thân tình và trân trọng.",
  },
  {
    title: "Ăn Ngon Cùng Nhau",
    desc: "Đồ ăn, thức uống được chăm chút kỹ lưỡng, ngon lành, sẵn sàng cho những cuộc vui trọn vẹn.",
  },
  {
    title: "Tươm Tất Đón Bạn",
    desc: "Không gian luôn sạch sẽ, thoải mái, được chăm chút từng góc nhỏ để mỗi vị khách ghé thăm đều cảm thấy như đang đến nhà một người bạn.",
  },
  {
    title: "Kết Nối Niềm Vui",
    desc: "Nơi niềm vui được gặp gỡ nhau, lan tỏa sự tích cực một cách lành mạnh, văn minh.",
  },
];

// Ảnh thẻ: phối cảnh 3D mặt tiền từng quán (đã chuẩn hóa 16:9)
// Ảnh chi nhánh đổi từ phối cảnh 3D mặt tiền sang ảnh không gian thật, giống trang Hệ thống HF (18/11/2026)
const branches = [
  { slug: "hong-lac", name: "Hi Friends Hồng Lạc", address: "153 Hồng Lạc, P. Bảy Hiền, TP.HCM", image: { src: "/images/branches/hi-friends-gaming-hong-lac-khong-gian.webp", alt: "Khu Couple Area tại Hi Friends Gaming Hồng Lạc" } },
  { slug: "to-hieu", name: "Hi Friends Tô Hiệu", address: "104 Tô Hiệu, P. Phú Thạnh, TP.HCM", image: { src: "/images/branches/hi-friends-gaming-to-hieu-khong-gian.webp", alt: "Game thủ chơi game trong khu máy Hi Friends Gaming Tô Hiệu" } },
  { slug: "song-hanh", name: "Hi Friends Song Hành", address: "81, 83 Song Hành, P. Bình Phú, TP.HCM", image: { src: "/images/branches/hi-friends-gaming-song-hanh-khong-gian.webp", alt: "Khu Medium Zone đèn LED hồng tím tại Hi Friends Gaming Song Hành" } },
  { slug: "tinh-lo-10", name: "Hi Friends Tỉnh Lộ 10", address: "928 Tỉnh Lộ 10, P. Bình Tân, TP.HCM", image: { src: "/images/branches/hi-friends-gaming-tinh-lo-10-khong-gian.webp", alt: "Khu VIP Zone đông khách tại Hi Friends Gaming Tỉnh Lộ 10" } },
];

const container = "max-w-6xl mx-auto px-5 md:px-8";
// text-pretty: trình duyệt tự ngắt dòng để không còn 1–2 chữ lẻ rớt xuống dòng cuối
const bodyText = "font-suisse text-[17px] md:text-[19px] leading-[1.6] text-black text-pretty";

// Tiêu đề mục đồng bộ với các trang khác (19/11/2026): sao xanh + khung xanh + khung hồng, có chuyển động khi rê chuột.
// Chữ tự tách 2 phần: "About" | phần còn lại, hoặc 2 chữ đầu | phần còn lại.
// Lệch lên/xuống, xoay tự nhiên cho từng tiêu đề, chọn cố định theo chữ để lần nào tải trang cũng giống nhau (19/11/2026)
const OFFSETS = [
  { a: "-rotate-2 top-[-0.14em]", b: "rotate-3 top-[0.18em]" },
  { a: "rotate-2 top-[0.16em]", b: "-rotate-2 top-[-0.12em]" },
  { a: "-rotate-3 top-[-0.06em]", b: "rotate-1 top-[0.22em]" },
  { a: "rotate-1 top-[0.12em]", b: "rotate-3 top-[-0.18em]" },
  { a: "-rotate-1 top-[-0.2em]", b: "-rotate-3 top-[0.1em]" },
];
// Hai tiêu đề được đổi kiểu lệch khác theo yêu cầu (19/11/2026)
const OFFSET_OVERRIDE: Record<string, number> = { "Where Every Game Finds A Friend": 2 };
const pickOffset = (key: string) => OFFSETS[OFFSET_OVERRIDE[key] ?? [...key].reduce((n, c) => n + c.charCodeAt(0), 0) % OFFSETS.length];

function BarHeading({ as: Tag = "h2", children, center = false, straight = false }: { as?: "h2" | "h3"; children: string; center?: boolean; straight?: boolean }) {
  const words = children.split(" ");
  const n = words[0].toLowerCase() === "about" || words.length < 3 ? 1 : children === "Where Every Game Finds A Friend" ? 3 : 2;
  const a = words.slice(0, n).join(" ");
  const b = words.slice(n).join(" ");
  // straight: giữ kiểu cũ không lệch (tiêu đề About, theo yêu cầu 19/11/2026)
  // "Ý nghĩa tên gọi" cũng giữ kiểu cũ không lệch (19/11/2026)
  const o = straight || children === "Ý nghĩa tên gọi" ? { a: "-rotate-2", b: "rotate-3" } : pickOffset(children);
  const size = Tag === "h2" ? "text-[20px] sm:text-[24px] md:text-[30px]" : "text-[16px] sm:text-[18px] md:text-[22px]";
  return (
    <Tag className={`hf-hl flex flex-wrap items-center gap-x-3 md:gap-x-4 gap-y-2 font-druk font-black uppercase text-white leading-none ${center ? "justify-center" : ""} ${size}`}>
      <Star color={CYAN} rot="rotate-[8deg]" />
      <span className={`hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] ${o.a}`} style={{ background: CYAN }}>{a}</span>
      {b && <span className={`hf-hl-box relative inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] whitespace-nowrap ${o.b}`} style={{ background: PINK }}>{b}</span>}
      {center && <Star color={PINK} rot="-rotate-[12deg]" />}
    </Tag>
  );
}

function FullImage({ image, height, position }: { image: { src: string; alt: string }; height: string; position?: string }) {
  return (
    <ScrollReveal variant="scale" duration={700}>
      <div className={`${container}`}>
        <div className={`relative w-full overflow-hidden bg-black ${height}`}>
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(min-width: 1152px) 1152px, 100vw"
            className="object-cover"
            style={position ? { objectPosition: position } : undefined}
          />
        </div>
      </div>
    </ScrollReveal>
  );
}

// 26/11/2026: các đoạn "Câu chuyện" sửa ở trang admin > Trang > Giới thiệu
export default async function GioiThieuPage() {
  const saved = (await getPages())["gioi-thieu"]?.story;
  const story = saved?.length ? saved : storyBlocks;
  return (
    <>
      {/* Hero "About us" đã xoá theo yêu cầu (16/11/2026); giữ H1 ẩn cho SEO */}
      <h1 className="sr-only">Về Hi Friends Gaming – Where Every Game Finds A Friend</h1>

      {/* Mục lục */}
      <section className={`${container} py-14 md:py-20`}>
        {/* Slogan dạng ảnh thiết kế, tách lớp để làm micro-interaction (components/SloganKetNoi.tsx) */}
        <h2>
          <SloganKetNoi />
        </h2>
        {/* Mục lục có micro-interaction (components/AboutToc.tsx) */}
        <AboutToc items={toc} />
      </section>

      {/* Dãy băng xanh xoay chéo giống trang Esport (19/11/2026) */}
      <div className="relative z-10 [overflow-x:clip] py-6 md:py-8">
        <div className="-rotate-2 scale-x-[1.06] origin-center">
          <BrandMarquee bgColor="bg-[#23c3f3]" />
        </div>
      </div>

      {/* 01. Về Hi Friends Gaming */}
      <section id="ve-hi-friends" className={`${container} scroll-mt-28 py-14 md:py-20`}>
        {/* 23/11/2026: ảnh cao bằng khối chữ (đầu ảnh ngang tiêu đề, đáy ảnh ngang dòng chữ cuối) */}
        <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-stretch">
          <ScrollReveal variant="scale" duration={700} className="md:h-full">
            <div className="relative w-full aspect-[3/2] md:aspect-auto md:h-full md:min-h-[320px] overflow-hidden bg-black">
              <Image
                src={aboutImages.intro.src}
                alt={aboutImages.intro.alt}
                fill
                sizes="(min-width: 768px) 560px, 100vw"
                unoptimized // 23/11/2026: dùng thẳng ảnh gốc 1600px (đã là webp nhẹ) cho nét, không để Next nén lại
                className="object-cover"
              />
            </div>
          </ScrollReveal>
          <ScrollReveal variant="up" delay={150} duration={700}>
            <BarHeading straight>About Hi Friends Gaming</BarHeading>
            <div className={`${bodyText} mt-5 space-y-4`}>
              <p>
                Hi Friends Gaming là chuỗi trung tâm giải trí game tại TP.HCM, ra đời năm 2023 với chi nhánh đầu tiên tại Hồng Lạc. Đến nay, Hi Friends có 4 chi nhánh: Hồng Lạc, Tô Hiệu, Song Hành và Tỉnh Lộ 10.
              </p>
              <p>
                Hi Friends dành cho tất cả những ai yêu thích giải trí: người chơi game lâu năm, học sinh, sinh viên, người đi làm cần một nơi thư giãn, hay những nhóm bạn muốn có một điểm hẹn quen thuộc. Mỗi chi nhánh đều có hệ thống máy hiện đại, không gian sạch đẹp và dịch vụ đồ ăn, thức uống ngay tại chỗ.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 02. Câu chuyện thương hiệu */}
      <section id="cau-chuyen" className="scroll-mt-28 pb-14 md:pb-20">
        <div className={container}>
          <div className="space-y-8 md:space-y-10">
            {story.map((block) => (
              <ScrollReveal key={block.title} variant="up" duration={600}>
                {!block.hideTitle && <BarHeading as="h3">{block.title}</BarHeading>}
                {block.kicker && (
                  <p className={`font-druk font-black uppercase text-[28px] md:text-[36px] leading-none ${block.hideTitle ? "" : "mt-4"}`} style={{ color: CYAN }}>
                    {block.kicker}
                  </p>
                )}
                <p className={`${bodyText} mt-3`}>{block.text}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>
        <div className="mt-12 md:mt-16">
          <FullImage image={aboutImages.story} height="h-[280px] md:h-[500px]" position="50% 60%" />
        </div>
      </section>

      {/* 03. Hành trình phát triển */}
      <section id="hanh-trinh" className={`${container} scroll-mt-28 pb-14 md:pb-20`}>
        <BarHeading>Hành trình phát triển</BarHeading>
        {/* Bấm vào mốc: ô vuông biến thành logo mark (components/TimelineMilestones.tsx) */}
        <TimelineMilestones items={milestones} />
      </section>

      {/* Logo */}
      <div className={`${container} pb-10 md:pb-14 flex justify-center`}>
        <Image src="/images/logochuki.png" alt="Logo Hi Friends" width={7042} height={4000} sizes="420px" className="w-[260px] md:w-[420px] h-auto" />
      </div>

      {/* 04. Giá trị */}
      <section id="gia-tri" className={`${container} scroll-mt-28 pb-14 md:pb-20`}>
        <BarHeading>Giá trị Hi Friends theo đuổi</BarHeading>
        <div className="grid md:grid-cols-2 gap-x-16 gap-y-12 md:gap-y-16 mt-10 md:mt-14 md:px-6">
          <style>{`
            .hf-value-star{transition:transform .5s cubic-bezier(.34,1.56,.64,1)}
            @media (hover:hover){.hf-value:hover .hf-value-star{transform:rotate(60deg) scale(1.12)}}
            @media (prefers-reduced-motion: reduce) and (max-width: 0px){.hf-value-star{transition:none}}
          `}</style>
          {values.map((v, i) => (
            <ScrollReveal key={v.title} variant="up" delay={80 * i} duration={500} className="hf-value">
              {/* Icon dấu sao giống slogan đầu trang, xen kẽ xanh/hồng kiểu bàn cờ; rê chuột thì xoay */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/images/about/slogan/${(i + Math.floor(i / 2)) % 2 === 0 ? "sao-xanh" : "sao-hong"}.png`}
                alt=""
                aria-hidden="true"
                className="hf-value-star block h-9 w-9 select-none"
                draggable={false}
              />
              <h3 className="font-druk font-black uppercase text-[18px] md:text-[20px] text-black mt-4">{v.title}</h3>
              <p className="font-suisse text-[16px] md:text-[17px] leading-[1.6] text-black/80 mt-2 text-balance">{v.desc}</p>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 05. Hệ thống */}
      <section id="he-thong" className="scroll-mt-28 pb-14 md:pb-20">
        <div className={container}>
          <hr className="border-black/20" />
          <div className="mt-12 md:mt-16"><BarHeading center>Hệ thống Hi Friends</BarHeading></div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 md:gap-6 xl:gap-4 mt-10 md:mt-12">
            {branches.map((b, i) => (
              <ScrollReveal key={b.slug} variant="up" delay={80 * i} duration={500} className="h-full">
                <Link href={`/he-thong-2f/${b.slug}`} className="group flex flex-col h-full">
                  <div className="relative w-full overflow-hidden bg-neutral-100 aspect-video">
                    <Image
                      src={b.image.src}
                      alt={b.image.alt}
                      fill
                      sizes="(min-width: 1280px) 270px, (min-width: 640px) 50vw, 100vw"
                      className="no-round object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="font-druk font-black uppercase text-[15px] lg:text-[16px] text-black mt-4 whitespace-nowrap">
                    {b.name}
                  </h3>
                  {/* Địa chỉ nằm gọn 1 dòng (không rớt "TP.HCM" xuống dòng); điện thoại nhỏ thì vẫn cho xuống dòng */}
                  <p className="font-suisse text-[15px] sm:text-[14px] xl:text-[13px] xl:tracking-[-0.01em] leading-[22px] text-black/70 mt-2 relative pl-6 xl:pl-5 sm:whitespace-nowrap">
                    <MapPin className="w-4 h-4 xl:w-3.5 xl:h-3.5 absolute left-0 top-[3px] xl:top-[4px]" aria-hidden="true" />
                    {b.address}
                  </p>
                </Link>
              </ScrollReveal>
            ))}
          </div>
          {/* Nút hiệu ứng đơn giản (20/11/2026): dùng chung .hf-cta trong globals.css — rê chuột nền chuyển xanh, mũi tên nhích phải */}
          <ScrollReveal variant="up" duration={600} className="text-center">
            <Link
              href="/he-thong-2f"
              className="hf-cta inline-flex items-center gap-2 mt-10 bg-black text-white px-6 py-3 font-druk-wide text-[13px] font-bold uppercase tracking-[0.04em]"
            >
              <span className="hf-cta-label">Xem hệ thống chi nhánh</span>
              <ArrowRight className="hf-cta-arrow w-4 h-4" aria-hidden="true" />
              <span className="hf-cta-bar" aria-hidden="true" />
            </Link>
          </ScrollReveal>
        </div>
      </section>

      <BrandMarquee bgColor="bg-[#e92a90]" />
    </>
  );
}
