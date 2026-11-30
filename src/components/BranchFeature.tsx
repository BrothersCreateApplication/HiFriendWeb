import type React from "react";
import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { type Store } from "@/data/stores";
import AddressIcon from "@/components/AddressIcon";
import { CYAN, HOTLINE, PINK, mapsUrl } from "@/components/BranchInfo";

// Khối chi nhánh theo bố cục mẫu Fen gửi (17/11/2026), chỉ lấy cách đặt chữ và ảnh, màu theo web:
// trên cùng là logo mark + tên chi nhánh (dòng "Hi Friends Gaming" đã xoá 17/11);
// bên dưới là khung viền: trái gồm địa chỉ, khu chơi, nhãn chi nhánh + signature, 3 chỉ số, 3 nút; phải là ảnh mặt tiền.
// Headline: tất cả căn trái như bản đầu (bản "random" đã bỏ 17/11/2026)
const HEADLINE = [
  { wrap: "justify-start", a: "-rotate-2", b: "rotate-3", star: CYAN, starRot: "rotate-[8deg]", starFirst: true },
];

// Ảnh không gian thật từng chi nhánh cho trang Hệ thống (Fen chọn 17/11/2026), chưa có thì dùng ảnh mặt tiền
const PHOTOS: Record<string, { src: string; alt: string }> = {
  "song-hanh": { src: "/images/branches/hi-friends-gaming-song-hanh-khong-gian.webp", alt: "Khu Medium Zone đèn LED hồng tím tại Hi Friends Gaming Song Hành" },
  "hong-lac": { src: "/images/branches/hi-friends-gaming-hong-lac-khong-gian.webp", alt: "Khu Couple Area tại Hi Friends Gaming Hồng Lạc" },
  "to-hieu": { src: "/images/branches/hi-friends-gaming-to-hieu-khong-gian.webp", alt: "Game thủ chơi game trong khu máy Hi Friends Gaming Tô Hiệu" },
  "tinh-lo-10": { src: "/images/branches/hi-friends-gaming-tinh-lo-10-khong-gian.webp", alt: "Khu VIP Zone đông khách tại Hi Friends Gaming Tỉnh Lộ 10" },
};

// Dấu sao dùng đúng hình sao của thương hiệu (giống slogan trang About Us), tô lại đúng mã màu xanh #23c3f3 / hồng #e92a90 của khung chữ (18/11/2026)
export function Star({ color, rot }: { color: string; rot: string }) {
  const file = color === PINK ? "sao-hong" : "sao-xanh";
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/images/${file}-hf.png`}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`hf-hl-star no-round w-[1.35em] h-[1.35em] shrink-0 select-none ${rot}`}
    />
  );
}

// Dùng chung cho trang Hệ thống (h2, nút "Xem chi tiết") và đầu trang chi tiết chi nhánh (h1, nút "Bảng giá", ảnh không bấm được) – 18/11/2026
export default function BranchFeature({
  store,
  index,
  headingLevel = "h2",
  primaryAction,
  linkPhoto = true,
  showFacts = false,
}: {
  store: Store;
  index: number;
  headingLevel?: "h1" | "h2";
  primaryAction?: { label: string; href: string };
  linkPhoto?: boolean;
  // Trang chi tiết: thay nhãn chi nhánh + Diện tích/Sức chứa bằng 2 dòng Khu chơi, Signature (18/11/2026)
  showFacts?: boolean;
}) {
  const Heading = headingLevel;
  const primary = primaryAction ?? { label: "Xem chi tiết", href: `/he-thong-2f/${store.slug}` };
  // Hai chỉ số Diện tích và Sức chứa (17/11/2026); chưa có số liệu thì hiện "Đang cập nhật"
  const stats = [
    { label: "Diện tích", value: store.area },
    { label: "Số lượng máy", value: store.capacity },
  ];
  // Nút hiệu ứng đơn giản (17/11/2026): chỉ đổi nền đen sang xanh khi rê chuột
  const btn =
    "inline-flex items-center justify-center rounded-none bg-black transition-colors duration-200 hover:bg-[#23c3f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#23c3f3] text-white px-3 py-2.5 font-druk-wide font-bold uppercase text-[11px] md:text-[12px] tracking-[0.06em] whitespace-nowrap";
  // Viền xen kẽ theo màu thương hiệu: chi nhánh lẻ xanh, chi nhánh chẵn hồng
  const photo = PHOTOS[store.slug] ?? store.facade;
  const v = HEADLINE[index % HEADLINE.length];

  return (
    <article id={store.slug} className="scroll-mt-28">
      {/* Đầu khối: logo mark + tên + dòng phụ */}
      {/* Headline chi nhánh theo mẫu Fen gửi, căn trái, dấu sao xanh đứng đầu. */}
      <Heading className={`hf-hl ${showFacts ? "lg:translate-y-5 " : ""}flex flex-wrap items-center gap-x-3 md:gap-x-4 gap-y-2 font-druk font-black uppercase text-white leading-none text-[22px] sm:text-[28px] md:text-[36px] ${v.wrap}`}>
        {linkPhoto ? (
          // Trang Hệ thống: bấm vào headline sẽ mở trang chi tiết chi nhánh (18/11/2026)
          <Link href={`/he-thong-2f/${store.slug}`} aria-label={`Xem chi tiết ${store.name}`} className="contents cursor-pointer">
            {v.starFirst && <Star color={v.star} rot={v.starRot} />}
            <span className={`hf-hl-box inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] ${v.a}`} style={{ background: CYAN, "--hl-shadow": PINK } as React.CSSProperties}>Hi Friends</span>
            <span className={`hf-hl-box inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] whitespace-nowrap ${v.b}`} style={{ background: PINK, "--hl-shadow": CYAN } as React.CSSProperties}>{store.shortName}</span>
            {!v.starFirst && <Star color={v.star} rot={v.starRot} />}
          </Link>
        ) : (
          <>
          {v.starFirst && <Star color={v.star} rot={v.starRot} />}
          <span className={`hf-hl-box inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] ${v.a}`} style={{ background: CYAN, "--hl-shadow": PINK } as React.CSSProperties}>Hi Friends</span>
          <span className={`hf-hl-box inline-block px-[0.4em] pt-[0.32em] pb-[0.28em] whitespace-nowrap ${v.b}`} style={{ background: PINK, "--hl-shadow": CYAN } as React.CSSProperties}>{store.shortName}</span>
          {!v.starFirst && <Star color={v.star} rot={v.starRot} />}
          </>
        )}
      </Heading>

      {/* Nội dung: chữ bên trái, ảnh bên phải (khung viền đã xoá 17/11/2026) */}
      <div className="mt-6 md:mt-8 grid lg:grid-cols-[1fr_42%] gap-6 lg:gap-12">
        {linkPhoto ? (
          <Link
            href={`/he-thong-2f/${store.slug}`}
            aria-label={`Xem chi tiết ${store.name}`}
            className="lg:order-2 relative block w-full aspect-video overflow-hidden rounded-[14px] md:rounded-[18px] bg-black group"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              preload={index === 0}
              sizes="(min-width: 1152px) 420px, (min-width: 1024px) 38vw, 100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          </Link>
        ) : (
          <div className="lg:order-2 relative block w-full aspect-video overflow-hidden rounded-[14px] md:rounded-[18px] bg-black">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              preload
              sizes="(min-width: 1152px) 420px, (min-width: 1024px) 38vw, 100vw"
              className="object-cover"
            />
          </div>
        )}

        <div className="lg:order-1 flex flex-col justify-center min-w-0">
          <p className="font-suisse font-bold text-black text-[17px] md:text-[19px] xl:text-[21px] leading-tight flex items-start gap-2 md:gap-3">
            {/* Icon địa chỉ thương hiệu, màu đen theo chữ */}
            <AddressIcon className="w-[0.95em] h-[0.95em] shrink-0 mt-[0.1em]" />
            {/* 23/11/2026: địa chỉ nằm 1 hàng (từ máy tính bảng trở lên); "P." luôn dính với tên phường */}
            <span className="md:whitespace-nowrap">{store.address.replace(/P\. /g, "P.\u00a0")}</span>
          </p>

          {showFacts ? (
            <ul className="mt-5 space-y-1.5 font-suisse text-[15px] md:text-[16px] text-black/80">
              {[
                { label: "Khu chơi", value: store.zones.map((z) => z.name).join(", ") },
                { label: "Signature", value: store.signature },
                // Giờ mở cửa: chỉ hiện khi đã nhập ở trang admin > Chi nhánh (26/11/2026)
                ...(store.hours ? [{ label: "Giờ mở cửa", value: store.hours }] : []),
              ].filter((f) => f.value).map((f) => (
                <li key={f.label} className="relative pl-4 text-balance">
                  <span className="absolute left-0" aria-hidden="true">•</span>
                  <strong className="font-bold uppercase text-black">{f.label}:</strong>{" "}
                  {/* Mỗi mục (VD "Stream Box") không bị cắt đôi khi xuống dòng */}
                  {f.value.split(", ").map((part, i, arr) => (
                    <Fragment key={i}>
                      <span className="whitespace-nowrap">
                        {part}
                        {i < arr.length - 1 ? "," : ""}
                      </span>
                      {i < arr.length - 1 ? " " : ""}
                    </Fragment>
                  ))}
                </li>
              ))}
            </ul>
          ) : (
            <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4">
              {/* 23/11/2026: bỏ nhãn chi nhánh / logo, chỉ còn "Hoạt động cả ngày" */}
              {/* 23/11/2026: chấm xanh lá nhấp nháy báo "đang hoạt động" */}
              <span className="inline-flex items-center gap-2 font-druk-wide font-bold uppercase text-black/50 text-[12px] md:text-[14px] tracking-[0.04em]">
                <span className="relative inline-flex h-2.5 w-2.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22c55e] opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#22c55e]" />
                </span>
                {/* 26/11/2026: có giờ mở cửa nhập ở admin thì hiện giờ, chưa có thì giữ chữ cũ */}
                {store.hours || "Hoạt động cả ngày"}
              </span>
            </div>

            <dl className="flex flex-wrap mt-5">
              {stats.map((s, i) => (
                <div key={s.label} className={`${i > 0 ? "border-l border-black/25 pl-5 md:pl-7" : ""} pr-5 md:pr-7`}>
                  <dt className="font-suisse text-[13px] md:text-[14px] text-black/60">{s.label}</dt>
                  <dd className="font-suisse font-bold text-black text-[17px] md:text-[20px] mt-0.5 whitespace-nowrap">{s.value ?? <span className="font-normal text-black/40 text-[15px] md:text-[17px]">Đang cập nhật</span>}</dd>
                </div>
              ))}
            </dl>
            </>
          )}

          <div className="flex flex-wrap gap-2 md:gap-3 mt-5 md:mt-6">
            <Link href={primary.href} className={btn}>
              {primary.label}
            </Link>
            <a href={mapsUrl(store)} target="_blank" rel="noopener noreferrer" className={btn}>
              Google Maps
            </a>
            <a href={`tel:${(store.hotline || HOTLINE).replace(/\D/g, "")}`} className={btn}>
              Hotline
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
