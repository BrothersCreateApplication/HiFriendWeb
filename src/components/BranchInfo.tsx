import { Fragment } from "react";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { getMinPrice, type Store } from "@/data/stores";

// Khối thông tin chi nhánh dùng chung cho trang Hệ thống và trang chi tiết (thiết kế "Cyber")
export const PINK = "#e92a90";
export const CYAN = "#23c3f3";
// Hotline chung đang hiển thị trên header
export const HOTLINE = "090 6268 202";

// Link bản đồ nhập ở trang admin > Chi nhánh được ưu tiên (26/11/2026); trống thì tìm theo tên + địa chỉ
export const mapsUrl = (store: Store) =>
  store.mapUrl && /^https:\/\//.test(store.mapUrl)
    ? store.mapUrl
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${store.name}, ${store.address}`)}`;

// Logo mark "=F" dùng ảnh gốc của thương hiệu (bản vẽ SVG cũ bị sai tỉ lệ, đã thay ngày 16/11/2026)
export function HFMark({ className = "" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/images/logo-mark-hi-friends.png" alt="" aria-hidden="true" width={640} height={307} className={className} draggable={false} />
  );
}

// Nút cơ bản giống trang Hệ thống HF và trang chủ (18/11/2026): nền đen, góc vuông, rê chuột đổi sang xanh
const button =
  "inline-flex items-center justify-center rounded-none bg-black text-white transition-colors duration-200 hover:bg-[#23c3f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#23c3f3] px-3 md:px-4 py-2.5 font-druk-wide text-[11px] md:text-[12px] font-bold uppercase tracking-[0.06em] whitespace-nowrap";

export default function BranchInfo({
  store,
  headingLevel = "h2",
  primaryAction,
}: {
  store: Store;
  headingLevel?: "h1" | "h2";
  primaryAction: { label: string; href: string };
}) {
  const Heading = headingLevel;
  const facts = [
    // Dòng "Khai trương" đã bỏ theo yêu cầu (16/11/2026); dữ liệu store.opened vẫn giữ trong data/stores.ts
    { label: "Khu chơi", value: store.zones.map((z) => z.name).join(", ") },
    { label: "Signature", value: store.signature },
    { label: "Giá từ", value: `${getMinPrice(store).toLocaleString("vi-VN")}đ/giờ` },
  ];

  return (
    <div>
      <div className="flex items-center gap-3 md:gap-4">
        <HFMark className="w-10 md:w-12 h-auto shrink-0" />
        <span className="w-px self-stretch bg-black/30" aria-hidden="true" />
        <Heading className="font-druk font-black uppercase text-black leading-[1.05] whitespace-nowrap text-[20px] sm:text-[26px] lg:text-[24px] xl:text-[30px]">
          {store.name.replace(" Gaming", "")}
        </Heading>
      </div>
      <p className="font-suisse font-semibold text-[15px] md:text-[16px] text-black mt-5 relative pl-6">
        <MapPin className="w-4 h-4 absolute left-0 top-[3px]" aria-hidden="true" />
        {store.address}
      </p>
      <div className="flex h-[3px] mt-5" aria-hidden="true">
        <span className="w-1/2" style={{ background: PINK }} />
        <span className="w-1/2" style={{ background: CYAN }} />
      </div>
      <div className="flex flex-wrap gap-2 md:gap-3 mt-5">
        <Link href={primaryAction.href} className={button}>
          {primaryAction.label}
        </Link>
        <a href={mapsUrl(store)} target="_blank" rel="noopener noreferrer" className={button}>
          Google Maps
        </a>
        <a href={`tel:${HOTLINE.replace(/\D/g, "")}`} className={button}>
          Hotline
        </a>
      </div>
      <ul className="mt-6 space-y-1.5 font-suisse text-[15px] md:text-[16px] text-black/80">
        {facts.map((f) => (
          <li key={f.label} className="relative pl-4 text-balance">
            <span className="absolute left-0" aria-hidden="true">•</span>
            <strong className="font-bold uppercase text-black">{f.label}:</strong>{" "}
            {/* Mỗi mục (VD "Stream Box") không bị cắt đôi khi xuống dòng; text-balance chia 2 dòng đều nhau,
                tránh 1 mục lẻ rớt xuống dòng cuối */}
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
    </div>
  );
}
