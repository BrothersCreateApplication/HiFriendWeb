// Nội dung gốc của các trang cố định (tách ra 26/11/2026 để trang admin > Trang hiện sẵn cho sửa).
// Sửa trên admin sẽ được ưu tiên; xoá bản sửa thì trang quay về nội dung ở đây.

export type StoryBlock = { title: string; hideTitle?: boolean; kicker?: string; text: string };

/** Trang Giới thiệu – các đoạn "Câu chuyện". */
export const STORY_BLOCKS: StoryBlock[] = [
  {
    title: "Khởi đầu",
    hideTitle: true, // tiêu đề "Khởi đầu" đã ẩn theo yêu cầu (16/11/2026)
    kicker: "Since 2023",
    text: "Kiến tạo không gian kết nối cảm xúc và con người thông qua giải trí tương tác, thể thao điện tử và nhiều điều hơn thế.",
  },
  {
    title: "Ý nghĩa tên gọi",
    text: "“Hi Friends” là lời chào thân thiện mở đầu cho mọi tình bạn: cùng giải trí, cùng chia sẻ và cùng tạo nên những điều tốt đẹp. Đó cũng là tinh thần phục vụ ở mọi chi nhánh, để ai bước vào cũng thấy được chào đón.",
  },
  {
    title: "Where Every Game Finds A Friend",
    text: "Tại Hi Friends Gaming, chúng tôi tin rằng gaming không chỉ là những trận đấu hay những chiến thắng, mà còn là nơi kết nối những con người có chung đam mê.",
  },
];

/** Trang Điểm khác biệt – 6 thẻ. */
export const DIFFERENCES: { icon: string; title: string; desc: string }[] = [
  {
    icon: "https://hifriends.vn/wp-content/uploads/2025/03/icon-hi-friends-nhuong-quyen_010.png",
    title: "MÔ HÌNH NHƯỢNG QUYỀN BÀI BẢN",
    desc: "Hệ thống nhượng quyền được xây dựng chuyên nghiệp từ quy trình vận hành, đào tạo nhân sự đến hỗ trợ marketing, giúp đối tác vận hành hiệu quả ngay từ ngày đầu.",
  },
  {
    icon: "https://hifriends.vn/wp-content/uploads/2025/03/icon-hi-friends-nhuong-quyen_013.png",
    title: "HỖ TRỢ TOÀN DIỆN 24/7",
    desc: "Đội ngũ chuyên gia giàu kinh nghiệm luôn sẵn sàng hỗ trợ đối tác trong mọi vấn đề từ kỹ thuật, vận hành đến kinh doanh.",
  },
  {
    icon: "https://hifriends.vn/wp-content/uploads/2025/03/icon-hi-friends-nhuong-quyen_015.png",
    title: "CÔNG NGHỆ & TRANG THIẾT BỊ HIỆN ĐẠI",
    desc: "Đầu tư vào hệ thống máy tính cấu hình cao, thiết bị gaming chuyên nghiệp, phần mềm quản lý hiện đại.",
  },
  {
    icon: "https://hifriends.vn/wp-content/uploads/2025/03/icon-hi-friends-nhuong-quyen_016.png",
    title: "GIẢI PHÁP F&B ĐỘC QUYỀN",
    desc: "Thực đơn độc đáo với công thức chế biến chuẩn hóa, chất lượng đồng đều, tạo trải nghiệm ẩm thực khác biệt.",
  },
  {
    icon: "https://hifriends.vn/wp-content/uploads/2025/03/icon-hi-friends-nhuong-quyen_014.png",
    title: "CHIẾN LƯỢC MARKETING & SỰ KIỆN",
    desc: "Tổ chức giải đấu game, sự kiện cộng đồng thường xuyên. Chiến lược marketing bài bản giúp thu hút khách hàng.",
  },
  {
    icon: "https://hifriends.vn/wp-content/uploads/2025/03/icon-hi-friends-nhuong-quyen_003.png",
    title: "ĐÀO TẠO & CHUYỂN GIAO KINH NGHIỆM",
    desc: "Chương trình đào tạo nhân sự bài bản, chuyển giao quy trình vận hành hiệu quả. Đội ngũ quản lý giàu kinh nghiệm.",
  },
];
