export interface AboutImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

// Ảnh thật các chi nhánh Hi Friends Gaming, đã nén WebP (rộng 1600px) trong public/images/about
export const aboutImages = {
  hero: {
    src: "/images/about/hi-friends-gaming-tinh-lo-10-dong-khach.webp",
    alt: "Không gian Hi Friends Gaming Tỉnh Lộ 10 đông khách chơi game, nhân viên hỗ trợ tại khu Medium Zone",
    width: 2000,
    height: 1333,
  },
  intro: {
    src: "/images/about/hi-friends-gaming-le-khai-truong.webp",
    alt: "Khách mời và đối tác chụp ảnh tại lễ khai trương Hi Friends Gaming",
    width: 1600,
    height: 1067,
  },
  closing: {
    src: "/images/about/hi-friends-gaming-khach-hang-trai-nghiem-may.webp",
    alt: "Khách hàng trải nghiệm dàn máy gaming tại Hi Friends Gaming",
    width: 1600,
    height: 1067,
  },
  story: {
    src: "/images/about/hi-friends-gaming-game-thu-choi-cung-nhau.webp",
    alt: "Nhóm game thủ cùng chơi và cổ vũ nhau tại Hi Friends Gaming",
    width: 1600,
    height: 1067,
  },
  hongLac3d: {
    src: "/images/about/hi-friends-gaming-hong-lac-mat-tien-3d-v3.webp",
    alt: "Phối cảnh 3D mặt tiền Hi Friends Gaming Hồng Lạc, 153 Hồng Lạc, P. Bảy Hiền, TP.HCM",
    width: 1600,
    height: 900,
  },
  toHieu3d: {
    src: "/images/about/hi-friends-gaming-to-hieu-mat-tien-3d-v3.webp",
    alt: "Phối cảnh 3D mặt tiền Hi Friends Gaming Tô Hiệu, 104 Tô Hiệu, P. Phú Thạnh, TP.HCM",
    width: 1600,
    height: 900,
  },
  songHanh3d: {
    src: "/images/about/hi-friends-gaming-song-hanh-mat-tien-3d-v3.webp",
    alt: "Phối cảnh 3D mặt tiền Hi Friends Gaming Song Hành, 81, 83 Song Hành, P. Bình Phú, TP.HCM",
    width: 1600,
    height: 900,
  },
  tinhLo103d: {
    src: "/images/about/hi-friends-gaming-tinh-lo-10-mat-tien-3d-v3.webp",
    alt: "Phối cảnh 3D mặt tiền Hi Friends Gaming Tỉnh Lộ 10, 928 Tỉnh Lộ 10, P. Bình Tân, TP.HCM",
    width: 1600,
    height: 900,
  },
  hongLac: {
    src: "/images/about/hi-friends-gaming-hong-lac-dan-may.webp",
    alt: "Dàn máy tính và ghế gaming tại Hi Friends Gaming Hồng Lạc",
    width: 1600,
    height: 1071,
  },
  toHieu: {
    src: "/images/about/hi-friends-gaming-to-hieu-quay-do-uong-v2.webp",
    alt: "Khu máy và quầy đồ uống với menu món signature tại Hi Friends Gaming Tô Hiệu",
    width: 1600,
    height: 851,
  },
  songHanh: {
    src: "/images/about/hi-friends-gaming-song-hanh-dan-may-v2.webp",
    alt: "Dàn máy tính dưới đèn LED xanh hồng tại Hi Friends Gaming Song Hành",
    width: 1600,
    height: 852,
  },
  tinhLo10: {
    src: "/images/about/hi-friends-gaming-tinh-lo-10-vip-zone.webp",
    alt: "Khu VIP Zone đông khách tại Hi Friends Gaming Tỉnh Lộ 10",
    width: 1600,
    height: 1067,
  },
} satisfies Record<string, AboutImage>;
