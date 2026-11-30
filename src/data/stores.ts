// Dữ liệu thật 4 chi nhánh, lấy từ bảng giá và hình nền desktop của từng quán.
// Mục nào chưa có dữ liệu thì để trống, không điền số liệu ước đoán.

export interface Video {
  url: string;
  poster?: string;
  title?: string;
}

// Dùng cho BranchReviews (hiện chưa gắn vào trang nào vì chưa có đánh giá thật)
export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
  avatar?: string;
}

export interface StoreImage {
  src: string;
  alt: string;
}

export interface Zone {
  name: string;
  price: string;
  unit?: string;
  specs?: string[];
}

export interface ComboGroup {
  title: string;
  note?: string;
  items: { label: string; price: string }[];
}

export interface Store {
  slug: string;
  name: string;
  shortName: string;
  address: string;
  opened: string;
  highlight?: string;
  // Diện tích và sức chứa hiển thị trên trang Hệ thống (VD "250 m²", "98 máy"). Để trống khi chưa có số liệu thật.
  area?: string;
  capacity?: string; // hiển thị với nhãn "Số lượng máy" (18/11/2026)
  // Khu chơi đặc trưng của quán (lấy từ bảng giá)
  signature: string;
  // 26/11/2026: nhập ở trang admin > Chi nhánh (để trống thì không hiện / dùng mặc định)
  hours?: string; // VD "8:00 – 24:00, cả tuần"
  mapUrl?: string; // link Google Maps của quán
  hotline?: string; // số gọi riêng của chi nhánh, trống = hotline chung
  desc: string;
  facade: StoreImage;
  images: StoreImage[];
  zones: Zone[];
  combos: ComboGroup[];
}

export const doubleDayPromo = {
  title: "Double Day X2",
  desc: "Nhân đôi giá trị nạp vào ngày đôi mỗi tháng, áp dụng khi nạp từ 50.000đ, tại cả 4 chi nhánh.",
};

export const stores: Store[] = [
  {
    slug: "hong-lac",
    // Diện tích + số lượng máy lấy theo phần chi nhánh trang chủ (18/11/2026)
    area: "300m²",
    capacity: "60+",
    name: "Hi Friends Gaming Hồng Lạc",
    shortName: "Hồng Lạc",
    address: "153 Hồng Lạc, P. Bảy Hiền, TP.HCM",
    opened: "08/2023",
    signature: "Dual Ryzen (màn hình 400Hz)",
    desc: "Chi nhánh đầu tiên của Hi Friends, khai trương tháng 08/2023, nơi khởi đầu tinh thần Better Together.",
    facade: {
      src: "/images/about/hi-friends-gaming-hong-lac-mat-tien-3d-v3.webp",
      alt: "Phối cảnh 3D mặt tiền Hi Friends Gaming Hồng Lạc, 153 Hồng Lạc, P. Bảy Hiền, TP.HCM",
    },
    images: [
      {
        src: "/images/about/hi-friends-gaming-hong-lac-dan-may.webp",
        alt: "Dàn máy tính và ghế gaming tại Hi Friends Gaming Hồng Lạc",
      },
      {
        src: "/images/about/hi-friends-gaming-hong-lac-better-together.webp",
        alt: "Vách kính in khẩu hiệu Better Together tại Hi Friends Gaming Hồng Lạc",
      },
      {
        src: "/images/branches/hi-friends-gaming-hong-lac-quay-le-tan.webp",
        alt: "Khách hàng làm thủ tục tại quầy lễ tân Hi Friends Gaming Hồng Lạc",
      },
      {
        src: "/images/branches/hi-friends-gaming-hong-lac-khu-choi-game.webp",
        alt: "Khách hàng chơi game trên ghế gaming tại Hi Friends Gaming Hồng Lạc",
      },
    ],
    zones: [
      { name: "Medium", price: "9.000đ", specs: ["Intel Core i3-12100F", "RTX 3060 8GB", "RAM 16GB", "Màn hình CMaster 27\" 165Hz"] },
      { name: "VIP", price: "11.000đ", specs: ["Intel Core i5-12400F", "RTX 3060 8GB", "RAM 32GB", "Màn hình Samsung 27\" 240Hz"] },
      { name: "FPS", price: "13.900đ", specs: ["Intel Core i5-13400F", "RTX 3060 8GB", "RAM 32GB", "Màn hình BenQ 24\" 240Hz"] },
      { name: "Dual Ryzen", price: "16.500đ", specs: ["AMD Ryzen 7 7800X3D", "RTX 5060", "RAM 32GB", "Màn hình 25\" 400Hz"] },
    ],
    combos: [
      {
        title: "Combo sáng",
        note: "8h–13h · 5 giờ chơi, tặng 1 ly nước",
        items: [
          { label: "Medium, VIP, FPS", price: "39.000đ" },
          { label: "Dual Ryzen", price: "49.000đ" },
        ],
      },
      {
        title: "Combo đêm",
        note: "23h–7h · 8 giờ chơi",
        items: [
          { label: "Medium", price: "30.000đ" },
          { label: "VIP", price: "30.000đ" },
          { label: "FPS", price: "40.000đ" },
          { label: "Dual Ryzen", price: "50.000đ" },
        ],
      },
    ],
  },
  {
    slug: "to-hieu",
    // Diện tích + số lượng máy lấy theo phần chi nhánh trang chủ (18/11/2026)
    area: "400m²",
    capacity: "90+",
    name: "Hi Friends Gaming Tô Hiệu",
    shortName: "Tô Hiệu",
    address: "104 Tô Hiệu, P. Phú Thạnh, TP.HCM",
    opened: "08/2024",
    signature: "Phòng Stream (RTX 5070)",
    desc: "Chi nhánh thứ hai của Hi Friends, khai trương tháng 08/2024, với nhiều khu chơi từ MOBA, FPS, Bootcamp đến phòng Stream.",
    facade: {
      src: "/images/about/hi-friends-gaming-to-hieu-mat-tien-3d-v3.webp",
      alt: "Phối cảnh 3D mặt tiền Hi Friends Gaming Tô Hiệu, 104 Tô Hiệu, P. Phú Thạnh, TP.HCM",
    },
    images: [
      {
        src: "/images/branches/hi-friends-gaming-to-hieu-khu-may-v2.webp",
        alt: "Khách hàng chơi game tại khu máy Hi Friends Gaming Tô Hiệu",
      },
      {
        src: "/images/about/hi-friends-gaming-to-hieu-quay-do-uong-v2.webp",
        alt: "Khu máy và quầy đồ uống với menu món signature tại Hi Friends Gaming Tô Hiệu",
      },
      {
        src: "/images/branches/hi-friends-gaming-to-hieu-vach-led-v2.webp",
        alt: "Dãy máy bên vách đèn LED xanh tím tại Hi Friends Gaming Tô Hiệu",
      },
      {
        src: "/images/branches/hi-friends-gaming-to-hieu-stream-box-v2.webp",
        alt: "Phòng Stream Box riêng tại Hi Friends Gaming Tô Hiệu",
      },
    ],
    zones: [
      { name: "MOBA", price: "9.000đ", specs: ["Intel Core i3-12100F", "RTX 3060", "RAM 16GB", "Màn hình MSI 27\" 180Hz"] },
      { name: "VIP", price: "11.000đ", specs: ["Intel Core i5-12400F", "RTX 3060 8GB", "RAM 16GB", "Màn hình MSI 27\" 2K 180Hz"] },
      { name: "Dual", price: "14.000đ", specs: ["Intel Core i5-12400F", "RTX 3060 12GB", "RAM 16GB", "Màn hình MSI 32\" 2K 165Hz"] },
      { name: "FPS", price: "14.000đ", specs: ["Intel Core i5-12400F", "RTX 4060", "RAM 32GB", "Màn hình Asus TUF 280Hz"] },
      { name: "Bootcamp", price: "17.000đ", specs: ["Intel Core i7-12700F", "RTX 4070 Super", "RAM 32GB", "Màn hình BenQ 24.5\" 360Hz"] },
      { name: "Stream", price: "49.000đ", specs: ["Intel Core i9-12900KF", "RTX 5070", "RAM 64GB", "Màn hình MSI 27\" 2K 300Hz + 24\" 240Hz"] },
    ],
    combos: [
      {
        title: "Combo sáng",
        note: "8h–13h · 5 giờ chơi, tặng 1 ly nước",
        items: [
          { label: "VIP, MOBA", price: "39.000đ" },
          { label: "Dual, FPS, Bootcamp", price: "49.000đ" },
        ],
      },
      {
        title: "Combo đêm",
        note: "23h–7h · 8 giờ chơi",
        items: [
          { label: "VIP, MOBA", price: "30.000đ" },
          { label: "Dual, FPS", price: "45.000đ" },
          { label: "Bootcamp", price: "60.000đ" },
        ],
      },
      {
        title: "Gói Stream",
        items: [
          { label: "5 giờ", price: "200.000đ" },
          { label: "8 giờ", price: "320.000đ" },
        ],
      },
    ],
  },
  {
    slug: "song-hanh",
    // Diện tích + số lượng máy lấy theo phần chi nhánh trang chủ (18/11/2026)
    area: "400m²",
    capacity: "70+",
    name: "Hi Friends Gaming Song Hành",
    shortName: "Song Hành",
    address: "81, 83 Song Hành, P. Bình Phú, TP.HCM",
    opened: "07/2025",
    signature: "Stream Box, Private Couple",
    desc: "Chi nhánh thứ ba của Hi Friends, khai trương tháng 07/2025, có khu Couple, Private Couple và phòng Stream Box.",
    facade: {
      src: "/images/about/hi-friends-gaming-song-hanh-mat-tien-3d-v3.webp",
      alt: "Phối cảnh 3D mặt tiền Hi Friends Gaming Song Hành, 81, 83 Song Hành, P. Bình Phú, TP.HCM",
    },
    images: [
      {
        src: "/images/about/hi-friends-gaming-song-hanh-dan-may-v2.webp",
        alt: "Dàn máy tính dưới đèn LED xanh hồng tại Hi Friends Gaming Song Hành",
      },
      {
        src: "/images/branches/hi-friends-gaming-song-hanh-quay-le-tan-v2.webp",
        alt: "Nhân viên tại quầy lễ tân và menu đồ uống của Hi Friends Gaming Song Hành",
      },
      {
        src: "/images/branches/hi-friends-gaming-song-hanh-khu-choi-game-v2.webp",
        alt: "Khu chơi game rộng với nhiều dãy máy và ghế gaming tại Hi Friends Gaming Song Hành",
      },
      {
        src: "/images/branches/hi-friends-gaming-song-hanh-quay-snack-nuoc-uong-v2.webp",
        alt: "Kệ snack và tủ nước uống tại Hi Friends Gaming Song Hành",
      },
    ],
    zones: [
      { name: "Medium", price: "11.000đ" },
      { name: "Couple", price: "15.000đ" },
      { name: "FPS", price: "16.000đ" },
      { name: "Dual FPS", price: "16.000đ" },
      { name: "Private Couple", price: "40.000đ", unit: "/giờ (2 máy)" },
      { name: "Stream Box", price: "70.000đ" },
    ],
    combos: [
      {
        title: "Combo sáng",
        note: "8h–13h · 5 giờ chơi, tặng 1 ly nước",
        items: [
          { label: "Medium", price: "39.000đ" },
          { label: "FPS Dual", price: "49.000đ" },
        ],
      },
      {
        title: "Combo đêm",
        note: "23h–7h · 8 giờ chơi",
        items: [
          { label: "Medium", price: "35.000đ" },
          { label: "FPS Dual", price: "50.000đ" },
        ],
      },
      {
        title: "Gói Stream Box",
        items: [
          { label: "3 giờ", price: "180.000đ" },
          { label: "5 giờ", price: "280.000đ" },
        ],
      },
    ],
  },
  {
    slug: "tinh-lo-10",
    name: "Hi Friends Gaming Tỉnh Lộ 10",
    shortName: "Tỉnh Lộ 10",
    address: "928 Tỉnh Lộ 10, P. Bình Tân, TP.HCM",
    opened: "09/2026",
    // Diện tích và số máy Fen cung cấp 20/11/2026
    area: "350m²",
    capacity: "70+",
    highlight: "Concept Bunker · Card đồ họa RTX 5060",
    signature: "FPS Bunker (concept Bunker)",
    desc: "Chi nhánh thứ tư của Hi Friends, khai trương tháng 09/2026, với không gian lấy cảm hứng từ concept Bunker.",
    facade: {
      src: "/images/about/hi-friends-gaming-tinh-lo-10-mat-tien-3d-v3.webp",
      alt: "Phối cảnh 3D mặt tiền Hi Friends Gaming Tỉnh Lộ 10, 928 Tỉnh Lộ 10, P. Bình Tân, TP.HCM",
    },
    images: [
      {
        src: "/images/about/hi-friends-gaming-tinh-lo-10-khong-gian-medium-zone.webp",
        alt: "Medium Zone đông khách với khẩu hiệu Where Every Game Finds A Friend tại Hi Friends Gaming Tỉnh Lộ 10",
      },
      {
        src: "/images/about/hi-friends-gaming-tinh-lo-10-vip-zone.webp",
        alt: "Khu VIP Zone đông khách tại Hi Friends Gaming Tỉnh Lộ 10",
      },
      {
        src: "/images/branches/hi-friends-gaming-tinh-lo-10-quay-energy-station.webp",
        alt: "Quầy order Energy Station phục vụ đồ uống tại Hi Friends Gaming Tỉnh Lộ 10",
      },
      {
        src: "/images/branches/hi-friends-gaming-tinh-lo-10-khach-choi-game.webp",
        alt: "Khách hàng đeo tai nghe chơi game trên ghế gaming tại Hi Friends Gaming Tỉnh Lộ 10",
      },
    ],
    zones: [
      { name: "Medium Zone", price: "12.000đ" },
      { name: "VIP Zone", price: "16.000đ" },
      { name: "FPS Bunker", price: "19.000đ" },
      { name: "Private Dual (không cửa)", price: "19.000đ" },
      { name: "Private Dual (có cửa)", price: "23.000đ" },
    ],
    combos: [
      {
        title: "Combo sáng",
        note: "8h–13h · 5 giờ chơi, tặng 1 ly nước",
        items: [
          { label: "Medium", price: "49.000đ" },
          { label: "VIP", price: "59.000đ" },
          { label: "FPS & Dual", price: "75.000đ" },
        ],
      },
      {
        title: "Combo đêm",
        note: "23h–7h · 8 giờ chơi",
        items: [
          { label: "Medium", price: "45.000đ" },
          { label: "VIP", price: "59.000đ" },
          { label: "FPS & Dual", price: "75.000đ" },
        ],
      },
    ],
  },
];

export const getStoreBySlug = (slug: string) =>
  stores.find((s) => s.slug === slug) ?? null;

export const getStoreNames = () =>
  stores.map((s) => ({ slug: s.slug, name: s.name }));

export const getMinPrice = (store: Store) =>
  store.zones.reduce((min, z) => Math.min(min, parseInt(z.price.replace(/\D/g, ""), 10)), Infinity);
