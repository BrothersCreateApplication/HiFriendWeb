import Image from "next/image";

type Props = {
  index: number;
  ign: string;
  realName?: string;
  role: string;
  bio: string[];
  portrait: string;
  portraitAlt: string;
  photos: { src: string; alt: string }[];
};

/** Thẻ tuyển thủ. Phần "Xem thêm ảnh" đã bỏ (17/11/2026); prop photos giữ để không phải sửa dữ liệu. */
export default function MemberCard({ ign, realName, bio, portrait, portraitAlt }: Props) {
  return (
    <article className="group">
      <div className="relative block w-full aspect-[4/5] overflow-hidden rounded-none bg-white">
        <Image src={portrait} alt={portraitAlt} fill sizes="(min-width: 1024px) 270px, (min-width: 640px) 50vw, 100vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" />
        {/* Số thứ tự 01–04 đã xoá (19/11/2026) */}
      </div>

      <h3 className="font-druk-wide font-bold uppercase text-[20px] md:text-[22px] mt-5 leading-none">{ign}</h3>
      {realName && <p className="font-suisse text-[13px] text-white/60 mt-1">{realName}</p>}
      {/* Dòng vai trò "Tuyển thủ FC Online" đã xoá (19/11/2026) */}
      {bio.length > 0 && (
        <div className="font-suisse text-[14px] leading-[1.6] text-white/75 mt-3 space-y-2">
          {bio.map((b) => (
            <p key={b}>{b}</p>
          ))}
        </div>
      )}

    </article>
  );
}
