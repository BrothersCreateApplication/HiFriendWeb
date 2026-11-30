// Kiểu dữ liệu + nội dung mặc định cho các mục cài đặt website (26/11/2026).
// Dùng được ở cả trình duyệt (trang admin) lẫn máy chủ. Mặc định = đúng nội dung đang có trong mã nguồn web.

/* ─── Thông tin website ─── */
export type SiteInfo = {
  brandName: string;
  hotline: string; // số gọi (nút hotline ở đầu trang), VD 0906268202
  hotlineDisplay: string; // cách hiển thị, VD 090 6268 202
  contactPhone: string; // số ở trang Liên hệ
  contactPhoneDisplay: string;
  email: string;
  address: string;
  website: string;
  facebook: string;
  zalo: string;
  youtube: string;
  tiktok: string;
  copyright: string;
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
  ga4: string; // G-XXXXXXX
  fbPixel: string; // chỉ số
  telegramChatFranchise: string;
  telegramChatBooking: string;
  telegramChatBranches: Record<string, string>; // theo tên chi nhánh
};
/** Bot token Telegram lưu riêng, không bao giờ gửi đầy đủ về trình duyệt. */
export type SiteSecrets = { telegramBotToken?: string };
export type SiteDoc = SiteInfo & SiteSecrets;

export const DEFAULT_SITE: SiteInfo = {
  brandName: "Hi Friends Gaming",
  hotline: "0906268202",
  hotlineDisplay: "090 6268 202",
  contactPhone: "0934060099",
  contactPhoneDisplay: "0934.06.00.99",
  email: "hifriendsnhuongquyen@gmail.com",
  address: "37 Bàu Cát 8, P.14, Q.Tân Bình, HCM",
  website: "https://hifriends.vn",
  facebook: "",
  zalo: "",
  youtube: "",
  tiktok: "",
  copyright: "© 2026 Hi Friends. Bản quyền thuộc về Hi Friends",
  seoTitle: "Trang chủ - Hi Friends Nhượng Quyền",
  seoDescription:
    "Hi Friends là mô hình kinh doanh Game Net nhượng quyền được xây dựng bài bản, mang đến cơ hội đầu tư hấp dẫn trong thị trường giải trí đầy tiềm năng.",
  ogImage: "",
  ga4: "",
  fbPixel: "",
  telegramChatFranchise: "",
  telegramChatBooking: "",
  telegramChatBranches: {},
};

/* ─── Menu ─── */
export type MenuLink = { label: string; href: string; hidden?: boolean };
export type FooterColumn = { title: string; links: MenuLink[] };
export type MenuDoc = { header: MenuLink[]; footer: FooterColumn[] };

export const DEFAULT_MENU: MenuDoc = {
  header: [
    { label: "About Us", href: "/gioi-thieu" },
    { label: "Hệ Thống HF", href: "/he-thong-2f" },
    { label: "ESPORT", href: "/esport" },
    { label: "Tin Tức", href: "/tin-tuc" },
    { label: "Hợp Tác Nhượng Quyền", href: "/doi-tac" },
  ],
  footer: [
    { title: "Về chúng tôi", links: [{ label: "Hệ Thống HF", href: "/he-thong-2f" }] },
    {
      title: "Chính sách",
      links: [
        { label: "Chính sách bảo mật", href: "#" },
        { label: "Chính sách thanh toán", href: "#" },
        { label: "Chính sách đổi trả", href: "#" },
      ],
    },
    {
      title: "Hỗ trợ",
      links: [
        { label: "Tin tức", href: "/tin-tuc" },
        { label: "Liên hệ", href: "/lien-he" },
        { label: "Tuyển dụng", href: "#" },
        { label: "Câu hỏi thường gặp", href: "#" },
      ],
    },
    {
      title: "Tin tức",
      links: [
        { label: "Tin tức", href: "/tin-tuc" },
        { label: "Sự kiện", href: "#" },
        { label: "Giải đấu", href: "#" },
        { label: "Khuyến mãi", href: "#" },
      ],
    },
  ],
};

/* ─── Thông báo ─── */
export type Notice = {
  id: string;
  text: string;
  linkLabel?: string;
  href?: string;
  place: "bar" | "popup";
  tone: "pink" | "cyan" | "black";
  image?: string; // ảnh cho popup
  start?: string; // YYYY-MM-DDTHH:mm (giờ VN), trống = ngay
  end?: string; // trống = không hết hạn
  active: boolean;
};

/* ─── Trang chủ ─── */
export type HeroSlide = { src: string; alt: string; href?: string };
export type HomeSectionKey = "statement" | "branches" | "experience" | "gallery" | "why" | "partners" | "contact";
export type HomeDoc = { slides: HeroSlide[]; sections: { key: HomeSectionKey; visible: boolean }[] };

export const HOME_SECTION_LABEL: Record<HomeSectionKey, string> = {
  statement: "Câu khẩu hiệu (Statement)",
  branches: "Hệ thống chi nhánh",
  experience: "Trải nghiệm",
  gallery: "Thư viện ảnh",
  why: "Vì sao chọn Hi Friends",
  partners: "Đối tác chiến lược",
  contact: "Liên hệ nhượng quyền (form)",
};

export const DEFAULT_HOME: HomeDoc = {
  slides: [
    { src: "/images/section-1/hi-friends-banner-check-in-map-moi.webp", alt: "Sự kiện Check-in Map Mới tại Hi Friends" },
    { src: "/images/section-1/hi-friends-welcome.webp", alt: "Hi Friends Gaming chào mừng bạn" },
    { src: "/images/section-1/hi-friends-gaming-center.webp", alt: "Không gian Hi Friends Gaming Center" },
  ],
  sections: (["statement", "branches", "experience", "gallery", "why", "partners", "contact"] as HomeSectionKey[]).map((key) => ({ key, visible: true })),
};

/* ─── Trang (các trang cố định) ─── */
export type PageKey = "gioi-thieu" | "diem-khac-biet" | "du-an" | "doi-tac" | "lien-he";
export type PageSeo = { seoTitle?: string; seoDescription?: string; ogImage?: string };
export type PagesDoc = {
  "gioi-thieu"?: PageSeo & { story?: { title: string; kicker?: string; text: string; hideTitle?: boolean }[] };
  "diem-khac-biet"?: PageSeo & { heroTitle?: string; heroText?: string; items?: { title: string; desc: string }[] };
  "du-an"?: PageSeo & { heroTitle?: string; heroText?: string };
  "doi-tac"?: PageSeo;
  "lien-he"?: PageSeo & { heroTitle?: string; heroText?: string; introTitle?: string; introText?: string };
};
export const PAGE_LABEL: Record<PageKey, string> = {
  "gioi-thieu": "Giới thiệu",
  "diem-khac-biet": "Điểm khác biệt",
  "du-an": "Dự án",
  "doi-tac": "Đối tác / Nhượng quyền",
  "lien-he": "Liên hệ",
};

/** Thông báo đang chạy theo giờ Việt Nam. */
export function isNoticeLive(n: Notice, now = new Date()): boolean {
  if (!n.active || !n.text.trim()) return false;
  const vn = new Date(now.getTime() + 7 * 3600_000).toISOString().slice(0, 16);
  if (n.start && vn < n.start) return false;
  if (n.end && vn > n.end) return false;
  return true;
}
