// Đội Hi Friends FC Online (Hi Friends FCO) – dữ liệu cho trang showcase /esport.
// Nguồn chính: fanpage https://www.facebook.com/hi.friends.esports (đọc ngày 12/11/2026, đã đăng nhập),
// ảnh studio trong G:\My Drive\Quốc MKT\Tasse media file\Hi Friends FCO\Hình tuyển thủ,
// ảnh fanpage lưu tại C:\Users\Administrator\Downloads\hffco-fanpage-2026-11-12.
// LƯU Ý: fanpage đã đăng bài chia tay cả 4 tuyển thủ sau FVPL Summer 2026, nên trang trình bày đây là
// "Đội hình FVPL Summer 2026". Khi có đội hình mới, thêm thành viên mới và đổi ROSTER_LABEL.
// [ĐIỀN: …] = thông tin còn thiếu, web không hiển thị phần này.

export interface FcoMember {
  slug: string;
  /** Tên thi đấu (IGN) */
  ign: string;
  /** Họ tên thật – fanpage có công khai, nhưng CHƯA hiển thị trên web cho đến khi chủ thương hiệu đồng ý */
  realName?: string;
  showRealName: boolean;
  role: string;
  bio: string[];
  portrait: string;
  portraitAlt: string;
  /** Ảnh phụ, hiện khi bấm mở rộng thẻ */
  photos: { src: string; alt: string }[];
  /** Bài nguồn của phần giới thiệu */
  sources: string[];
  published: boolean;
}

export interface FcoMoment {
  src: string;
  alt: string;
  caption: string;
}

export const FCO_FANPAGE = "https://www.facebook.com/hi.friends.esports";
export const ROSTER_LABEL = "Đội hình FVPL Summer 2026";

export const fcoTeam = {
  name: "Hi Friends FC Online",
  shortName: "Hi Friends FCO",
  sport: "FC Online",
  // Nguyên văn ý từ bài "Hi Friends chính thức tham gia đường đua FC Online!" và phần Giới thiệu của fanpage
  intro: [
    "Hi Friends FC Online là sự kết hợp của bốn mảnh ghép riêng biệt nhưng đồng điệu về mục tiêu. Nền tảng của đội được xây dựng dựa trên sự thấu hiểu và ăn ý của nhau.",
    "Sự giao thoa giữa kinh nghiệm thực chiến vững vàng và tư duy nhạy bén chính là bệ phóng giúp đội luôn phối hợp nhịp nhàng và sẵn sàng chinh phục những thử thách phía trước.",
  ],
  base: { name: "Hi Friends Gaming Tô Hiệu", address: "104 Tô Hiệu, P. Phú Thạnh, TP.HCM", href: "/he-thong-2f/to-hieu" },
  heroImage: "/images/esport/hi-friends-fco-doi-hinh-studio-v3.webp",
  heroAlt: "Bốn tuyển thủ Hi Friends FC Online mặc áo đấu Hi Friends Esports trong bộ ảnh studio",
  facts: [
    { label: "Bộ môn", value: "FC Online" },
    { label: "Giải đấu", value: "FVPL Summer 2026" },
    { label: "Thành tích", value: "Top 8 vòng loại, vào Swiss Stage" },
    { label: "Sân nhà", value: "Hi Friends Tô Hiệu" },
  ],
};

export const fcoMembers: FcoMember[] = [
  {
    slug: "van-the",
    ign: "Vanthe",
    realName: "Nguyễn Văn Thể",
    showRealName: false,
    role: "Tuyển thủ FC Online",
    bio: [
      "Hiện thân của bản lĩnh thép và sự điềm tĩnh trong thi đấu. Vanthe chọn lối đá chậm rãi nhưng đầy chắc chắn, kiểm soát thế trận bằng sự tỉnh táo và khả năng đọc tình huống ổn định.",
      "Sự nguy hiểm của anh nằm ở sự lạnh lùng trong từng quyết định và khả năng trừng phạt sai lầm của đối thủ ở những thời điểm quan trọng nhất. Càng áp lực, anh càng lì lợm.",
    ],
    portrait: "/images/esport/hi-friends-fco-van-the-chan-dung-studio.webp",
    portraitAlt: "Tuyển thủ Vanthe của Hi Friends FC Online khoanh tay trong áo đấu Hi Friends Esports",
    photos: [
      { src: "/images/esport/hi-friends-fco-van-the-poster.webp", alt: "Poster giới thiệu tuyển thủ Vanthe của Hi Friends FC Online" },
      { src: "/images/esport/hi-friends-fco-van-the-anh-2.webp", alt: "Vanthe trong bộ ảnh tuyển thủ Hi Friends FC Online" },
    ],
    sources: ["Fanpage Hi Friends FC Online, bài “Hi Friends FC Online - Chào đón Vanthe và CT05”"],
    published: true,
  },
  {
    slug: "ct05",
    ign: "CT05",
    realName: "Ngô Phú Bình",
    showRealName: false,
    role: "Tuyển thủ FC Online",
    bio: [
      "Người anh thầm lặng phía sau ánh đèn sân khấu thi đấu. Không chỉ đồng hành cùng đội trong những trận đấu căng thẳng, CT05 còn là chỗ dựa tinh thần, âm thầm lo liệu mọi thứ để anh em có trạng thái tốt nhất khi bước vào trận.",
      "Từ hậu cần, sắp xếp đến chăm sóc tinh thần cả đội, anh luôn xuất hiện đúng lúc bằng sự tận tâm và trách nhiệm. Một người giữ lửa cho tập thể.",
    ],
    portrait: "/images/esport/hi-friends-fco-ct05-chan-dung-studio.webp",
    portraitAlt: "Tuyển thủ CT05 của Hi Friends FC Online khoanh tay trong áo đấu Hi Friends Esports",
    photos: [
      { src: "/images/esport/hi-friends-fco-ct05-poster.webp", alt: "Poster giới thiệu tuyển thủ CT05 của Hi Friends FC Online" },
      { src: "/images/esport/hi-friends-fco-ct05-anh-3.webp", alt: "CT05 trong bộ ảnh tuyển thủ Hi Friends FC Online" },
    ],
    sources: ["Fanpage Hi Friends FC Online, bài “Hi Friends FC Online - Chào đón Vanthe và CT05”"],
    published: true,
  },
  {
    slug: "maddison",
    ign: "Maddison",
    realName: "Nguyễn Minh Quí",
    showRealName: false,
    role: "Tuyển thủ FC Online",
    bio: [
      "Không ồn ào, không phô trương, Maddison là mẫu tuyển thủ luôn biết cách khẳng định dấu ấn bằng phong độ ổn định và tinh thần thi đấu bền bỉ qua từng vòng đấu.",
    ],
    portrait: "/images/esport/hi-friends-fco-maddison-chan-dung-studio.webp",
    portraitAlt: "Tuyển thủ Maddison của Hi Friends FC Online khoanh tay trong áo đấu Hi Friends Esports",
    photos: [
      { src: "/images/esport/hi-friends-fco-maddison-poster.webp", alt: "Poster giới thiệu tuyển thủ Maddison của Hi Friends FC Online" },
      { src: "/images/esport/hi-friends-fco-maddison-anh-2.webp", alt: "Maddison trong bộ ảnh tuyển thủ Hi Friends FC Online" },
    ],
    sources: ["Fanpage Hi Friends FC Online, bài “Hi Friends FC Online - Chào đón Maddison”"],
    published: true,
  },
  {
    slug: "jugend",
    ign: "Jugend",
    realName: "Trà Anh Duy",
    showRealName: false,
    role: "Tuyển thủ FC Online",
    bio: [
      "Mẫu tuyển thủ sở hữu khả năng tấn công trực diện đầy áp lực. Không chỉ vậy, Jugend còn nổi bật với lối chơi ổn định, chắc chắn và khả năng duy trì phong độ xuyên suốt trận đấu.",
      "Anh cũng là người trực tiếp giao lưu solo với người chơi tại Hi Friends Tỉnh Lộ 10 ngày 26/09/2026.",
    ],
    portrait: "/images/esport/hi-friends-fco-jugend-chan-dung-studio.webp",
    portraitAlt: "Tuyển thủ Jugend của Hi Friends FC Online khoanh tay trong áo đấu Hi Friends Esports",
    photos: [
      { src: "/images/esport/hi-friends-fco-jugend-poster.webp", alt: "Poster giới thiệu tuyển thủ Jugend của Hi Friends FC Online" },
      { src: "/images/esport/hi-friends-fco-jugend-anh-3.webp", alt: "Jugend trong bộ ảnh tuyển thủ Hi Friends FC Online" },
    ],
    sources: [
      "Fanpage Hi Friends FC Online, bài “Hi Friends FC Online - Chào đón Jugend”",
      "Fanpage Hi Friends FC Online, các bài về buổi solo ngày 26/09/2026",
    ],
    published: true,
  },
];

export const fcoMoments: FcoMoment[] = [
  {
    src: "/images/esport/hi-friends-fco-media-day.webp",
    alt: "Bốn tuyển thủ Hi Friends FC Online đứng cạnh nhau trong buổi chụp ảnh Media Day",
    caption: "Media Day của Hi Friends FCO.",
  },
  {
    src: "/images/esport/hi-friends-fco-media-day-hau-truong.webp",
    alt: "Hậu trường buổi chụp ảnh tuyển thủ Hi Friends FC Online trong studio",
    caption: "Hậu trường buổi chụp ảnh tuyển thủ.",
  },
  {
    src: "/images/esport/hi-friends-fco-top-8-vong-loai-fvpl-summer-2026.webp",
    alt: "Ảnh Hi Friends FCO vào Top 8 vòng loại, giành vé Swiss Stage FVPL Summer 2026",
    caption: "Hi Friends FCO vào Top 8 vòng loại, giành vé Swiss Stage FVPL Summer 2026.",
  },
  // 3 poster lịch thi đấu (SGLX, NK, YOLO) đã bỏ khỏi Khoảnh khắc thi đấu (17/11/2026)
  {
    src: "/images/esport/solo-cung-jugend-tinh-lo-10-tran-dau-1.webp",
    alt: "Người chơi solo FC Online cùng Jugend tại Hi Friends Gaming Tỉnh Lộ 10",
    caption: "Solo cùng Jugend tại Hi Friends Tỉnh Lộ 10, ngày 26/09/2026.",
  },
  {
    src: "/images/esport/solo-cung-jugend-tinh-lo-10-nguoi-thang-1.webp",
    alt: "Người chơi thắng Jugend nhận áo đấu Hi Friends FCO tại Hi Friends Tỉnh Lộ 10",
    caption: "Người chơi thắng Jugend nhận áo đấu Hi Friends FCO.",
  },
  {
    src: "/images/esport/solo-cung-jugend-tinh-lo-10-nguoi-thang-2.webp",
    alt: "Jugend trao áo đấu Hi Friends FCO cho người chơi thắng tại buổi solo",
    caption: "Thêm một người chơi mang áo đấu Hi Friends FCO về nhà.",
  },
];

/** Lịch sử thi đấu và hoạt động – chỉ mục có căn cứ trên fanpage. */
export const fcoHistory: { date: string; title: string; detail: string; href?: string }[] = [
  {
    date: "Vòng loại",
    title: "Road to Swiss Stage – FVPL Summer 2026",
    detail:
      "Hi Friends FC Online hoàn thành mục tiêu, ghi tên vào Top 8 và giành vé vào Swiss Stage. Theo fanpage, đội dừng chân ở bán kết vòng loại nhưng vẫn giành tấm vé đi tiếp.",
  },
  {
    date: "25/07/2026",
    title: "Swiss Stage: Hi Friends FCO gặp SGLX",
    detail: "Trận ra quân lúc 15:30, nhánh 0-0, thể thức BO5.",
  },
  {
    date: "01/08/2026",
    title: "Swiss Stage: Hi Friends FCO gặp NK",
    detail: "Nhánh 0-1, 18:30, thể thức BO5.",
  },
  {
    date: "09/08/2026",
    title: "Swiss Stage: Hi Friends FCO gặp YOLO",
    detail: "Nhánh 0-2, 14:00, thể thức BO5, trận quyết định suất đi tiếp. Sau trận này, fanpage đăng lời chia tay mùa giải FVPL Summer 2026.",
  },
  {
    date: "26/09/2026",
    title: "Solo cùng Jugend tại Hi Friends Tỉnh Lộ 10",
    detail:
      "Người chơi solo trực tiếp với Jugend từ 18h đến 21h, ai thắng nhận áo đấu Hi Friends FCO. Theo tổng kết ngày 02/10/2026, đã có người chơi thắng và nhận áo.",
    href: "/esport/solo-cung-tuyen-thu-fc-online-jugend-hi-friends-tinh-lo-10",
  },
];

/** Bỏ các đoạn [ĐIỀN] khi hiển thị. */
export const stripFill = (s: string) => s.replace(/\s*\[ĐIỀN:[^\]]*\]/g, "").trim();

/** Bỏ các câu chỉ chứa [ĐIỀN] khi hiển thị. */
export const visibleBio = (m: FcoMember) => m.bio.map(stripFill).filter(Boolean);
