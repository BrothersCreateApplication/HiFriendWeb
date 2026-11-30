import Image from "next/image";
import Link from "next/link";
import { getMinPrice, type Store } from "@/data/stores";
import { CYAN, HOTLINE, PINK, mapsUrl } from "@/components/BranchInfo";

// Thẻ chi nhánh theo bố cục mẫu Fen gửi (17/11/2026), màu đồng bộ web: nền trắng, viền đen, bóng hồng/xanh:
// trái là tên, địa chỉ, nhãn, 3 chỉ số và 3 nút viền trắng; phải là ảnh mặt tiền trong khung bo góc.
// Chỉ số lấy từ dữ liệu thật trong data/stores.ts (số khu chơi, giá từ, số gói combo).

export const branchCardCss = `
.hfc{position:relative;isolation:isolate;background:#fff;border:2px solid #000;
  box-shadow:8px 8px 0 ${PINK};
  transition:transform .45s cubic-bezier(.34,1.56,.64,1),box-shadow .45s cubic-bezier(.34,1.56,.64,1)}
.hfc-top{position:absolute;top:0;left:0;right:0;height:6px;display:flex;pointer-events:none}
.hfc-top span{flex:1}
.hfc-stripes{position:absolute;top:18px;right:18px;width:64px;height:12px;pointer-events:none;
  background:repeating-linear-gradient(115deg,${PINK} 0 6px,transparent 6px 10px,${CYAN} 10px 16px,transparent 16px 20px)}
.hfc-foot{position:absolute;left:3rem;bottom:18px;display:flex;align-items:center;gap:10px;pointer-events:none}
.hfc-foot i{display:block;width:56px;height:10px;background:repeating-linear-gradient(115deg,#000 0 8px,transparent 8px 14px)}
.hfc-foot b{display:block;width:180px;height:2px;background:linear-gradient(90deg,#000,transparent)}
.hfc-dot{position:relative;width:8px;height:8px;border-radius:9999px;background:${CYAN}}
.hfc-dot::after{content:"";position:absolute;inset:0;border-radius:inherit;background:${CYAN};animation:hfcPing 1.8s cubic-bezier(0,0,.2,1) infinite}
@keyframes hfcPing{75%,100%{transform:scale(2.6);opacity:0}}
.hfc-slash{display:inline-block;color:${PINK};transform:skewX(-12deg);transition:transform .45s cubic-bezier(.34,1.56,.64,1),color .25s}
.hfc-img{transition:transform .8s cubic-bezier(.22,1,.36,1)}
@media (hover:hover){
  .hfc:hover{transform:translate(-4px,-4px);box-shadow:12px 12px 0 ${CYAN}}
  .hfc:hover .hfc-img{transform:scale(1.04)}
  .hfc:hover .hfc-slash{transform:skewX(-12deg) translateX(-4px);color:${CYAN}}
}
@media (prefers-reduced-motion: reduce){.hfc,.hfc-img,.hfc-slash{transition:none}.hfc-dot::after{animation:none}}
`;

function Bar() {
  return <span className="hf-cta-bar" aria-hidden="true" />;
}

export default function BranchCard({ store, index }: { store: Store; index: number }) {
  const stats = [
    { label: "Khu chơi", value: `${store.zones.length} khu` },
    { label: "Giá từ", value: `${getMinPrice(store).toLocaleString("vi-VN")}đ/h` },
    { label: "Combo", value: `${store.combos.length} gói` },
  ];
  const btn =
    "hf-cta inline-flex items-center justify-center bg-black text-white px-2 py-3 md:py-3.5 font-druk-wide font-bold uppercase text-[11px] sm:text-[13px] md:text-[15px] tracking-[0.02em] whitespace-nowrap";
  return (
    <article
      id={store.slug}
      className="hfc scroll-mt-28 overflow-hidden text-black grid lg:grid-cols-[1fr_44%] gap-6 lg:gap-8 p-4 pt-6 sm:p-6 sm:pt-8 md:p-8 md:pt-10 lg:pl-12 lg:pb-14"
    >
      <span className="hfc-top" aria-hidden="true"><span style={{ background: PINK }} /><span style={{ background: CYAN }} /></span>
      <span className="hfc-stripes hidden lg:block" aria-hidden="true" />
      <span className="hfc-foot hidden lg:flex" aria-hidden="true"><i /><b /></span>

      {/* Ảnh mặt tiền: trên điện thoại nằm trên, máy tính nằm bên phải */}
      <Link
        href={`/he-thong-2f/${store.slug}`}
        aria-label={`Xem chi tiết ${store.name}`}
        className="lg:order-2 relative block w-full aspect-video lg:aspect-auto lg:min-h-[300px] overflow-hidden border-2 border-black bg-black"
      >
        <Image
          src={store.facade.src}
          alt={store.facade.alt}
          fill
          preload={index === 0}
          sizes="(min-width: 1152px) 470px, (min-width: 1024px) 42vw, 100vw"
          className="hfc-img object-cover"
        />
      </Link>

      <div className="lg:order-1 flex flex-col justify-center min-w-0">
        <h2 className="font-druk font-black uppercase leading-[1.05] text-[28px] sm:text-[36px] md:text-[44px] xl:text-[50px] flex items-baseline gap-3">
          <span className="hfc-slash" aria-hidden="true">/</span>
          <span className="whitespace-nowrap">{store.shortName}</span>
        </h2>
        <p className="font-suisse text-[15px] md:text-[18px] text-black/75 mt-2 md:mt-3 pl-7 md:pl-9">{store.address}</p>

        <div className="flex flex-wrap items-center gap-3 md:gap-5 mt-5 md:mt-6">
          <span className="inline-flex items-center gap-2.5 rounded-full border-2 border-black px-4 py-1.5 font-suisse font-semibold text-[13px] md:text-[15px]">
            <span className="hfc-dot" aria-hidden="true" />
            Chi nhánh {String(index + 1).padStart(2, "0")}
          </span>
          <span className="hidden sm:block w-px h-7 bg-black/30" aria-hidden="true" />
          <span className="font-druk-wide font-bold uppercase text-[12px] md:text-[15px] tracking-[0.03em]">{store.signature}</span>
        </div>

        <dl className="grid grid-cols-3 mt-6 md:mt-7">
          {stats.map((s, i) => (
            <div key={s.label} className={`${i > 0 ? "border-l border-black/20 pl-4 md:pl-8" : ""} pr-2`}>
              <dt className="font-suisse text-[13px] md:text-[17px] text-black/60">{s.label}</dt>
              <dd className="font-suisse font-bold text-[18px] sm:text-[24px] md:text-[30px] leading-tight mt-1 whitespace-nowrap">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="grid grid-cols-3 gap-2 sm:gap-3 md:gap-4 mt-6 md:mt-8">
          <Link href={`/he-thong-2f/${store.slug}`} className={btn}>
            <span className="hf-cta-label">Xem thông tin</span>
            <Bar />
          </Link>
          <a href={mapsUrl(store)} target="_blank" rel="noopener noreferrer" className={btn}>
            <span className="hf-cta-label">Xem bản đồ</span>
            <Bar />
          </a>
          <a href={`tel:${HOTLINE.replace(/\D/g, "")}`} className={btn}>
            <span className="hf-cta-label">Gọi hotline</span>
            <Bar />
          </a>
        </div>
      </div>
    </article>
  );
}
