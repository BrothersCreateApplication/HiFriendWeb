# Bật lưu data khách bằng Supabase (26/11/2026)

Web có **2 kho data riêng biệt**, mỗi kho một mục trong admin:

| Kho | Bảng Supabase | Trang admin | Nhận từ form |
|---|---|---|---|
| Data nhượng quyền | `franchise_leads` | `/admin/data-nhuong-quyen` | Đăng ký nhượng quyền + Liên hệ hợp tác (`/doi-tac`), Đăng ký tư vấn (trang chủ), "Đồng hành cùng nhà đầu tư" và "Gửi tin nhắn" khi khách chọn *Nhượng quyền* (`/lien-he`) |
| Data đặt chỗ chơi game | `game_bookings` | `/admin/data-dat-cho` | Đặt máy (trang từng chi nhánh), "Gửi tin nhắn" khi khách chọn *Chơi game* (`/lien-he`) |

## Hai cách lưu (web tự chọn)

| Tình huống | Data lưu ở đâu |
|---|---|
| **Chưa** có `SUPABASE_URL` và `SUPABASE_SERVICE_KEY` trong `.env.local` | File trong thư mục `data/` của web: `data/franchise_leads.json` (nhượng quyền) và `data/game_bookings.json` (đặt chỗ). Mỗi lần ghi sẽ giữ thêm 1 bản `.bak` ngay trước đó. |
| **Đã** có 2 khoá Supabase | Supabase (làm theo các bước bên dưới) |

Bài viết và ảnh tải lên ở trang admin (`/admin/bai-viet`, `/admin/thu-vien`) cũng theo quy tắc này. Chưa có Supabase thì chúng lưu trong thư mục `content/` của web (`content/posts.json` và `content/uploads/`). Lần lưu bài đầu tiên sẽ chép các bài có sẵn trong mã nguồn vào đó. Có Supabase thì lưu ở bảng `posts` và kho ảnh `media`, đã có sẵn trong `supabase/schema.sql`.

**Khi dùng chế độ lưu file** (áp dụng cho cả `data/` lẫn `content/`):
- Chỉ dùng được khi web chạy trên **máy chủ riêng (VPS) hoặc máy tính**. Trên Vercel, data sẽ bị mất sau mỗi lần deploy hoặc khởi động lại.
- **Khi cập nhật web lên bản mới, KHÔNG xoá và KHÔNG ghi đè thư mục `data/`.** Thư mục này không nằm trong file zip đóng gói, nên giải nén bản mới đè lên vẫn giữ được data cũ.
- Vào admin bấm **Tải bản sao lưu** (ở cả 2 màn) định kỳ, ví dụ mỗi tuần, rồi cất file sao lưu ở nơi khác (Google Drive…).
- Muốn chuyển sang Supabase sau này: làm các bước dưới đây. Data cũ trong `data/` không tự chuyển sang, cần nhờ chuyển giúp.

Phần dưới đây chỉ cần làm khi muốn dùng Supabase.

## Bước 1. Tạo project Supabase (miễn phí)
1. Vào https://supabase.com, đăng nhập, bấm **New project**.
2. Đặt tên (VD `hi-friends`), đặt mật khẩu database rồi tự lưu lại. Region nên chọn **Southeast Asia (Singapore)**.
3. Chờ khoảng 1–2 phút để project tạo xong.

## Bước 2. Tạo 2 bảng
1. Trong project, mở **SQL Editor** rồi bấm **New query**.
2. Mở file `supabase/schema.sql` trong thư mục web, copy **toàn bộ** nội dung, dán vào ô query rồi bấm **Run**.
3. Mở **Table Editor**, kiểm tra thấy 2 bảng `franchise_leads` và `game_bookings`.

## Bước 3. Lấy 2 khoá và dán vào `.env.local`
1. Vào **Project Settings → API** (hoặc **Data API / API Keys**).
2. Copy **Project URL** và khoá **service_role** (khoá bí mật, *không* phải khoá anon/public).
3. Mở file `.env.local` trong thư mục web, thêm 2 dòng:
   ```
   SUPABASE_URL=https://xxxx.supabase.co
   SUPABASE_SERVICE_KEY=eyJ...   (khoá service_role)
   ```
4. **Không gửi khoá service_role qua chat, email hay Zalo.** Ai có khoá này là đọc được toàn bộ data khách.

## Bước 4. (Tuỳ chọn) Báo tin Telegram
Thêm vào `.env.local` nếu muốn nhận tin ngay khi có khách gửi form:
```
TELEGRAM_BOT_TOKEN=123456:ABC...          # tạo bot qua @BotFather
TELEGRAM_CHAT_FRANCHISE=-100xxxxxxxxxx    # nhóm nhận lead nhượng quyền
TELEGRAM_CHAT_BOOKING=-100xxxxxxxxxx      # nhóm chung nhận đặt chỗ
# Nhóm riêng từng chi nhánh (không bắt buộc, thiếu thì gửi vào nhóm chung):
TELEGRAM_CHAT_BOOKING_HONG_LAC=
TELEGRAM_CHAT_BOOKING_TO_HIEU=
TELEGRAM_CHAT_BOOKING_SONG_HANH=
TELEGRAM_CHAT_BOOKING_TINH_LO_10=
```

## Bước 5. Build và chạy lại
```
npm run build
npm run start -- -p 3000
```
Nếu web đặt trên Vercel: nhập các biến trên vào **Settings → Environment Variables** rồi Deploy lại.

## Kiểm tra
1. Vào một trang chi nhánh, gửi thử form Đặt máy bằng SĐT của bạn.
2. Vào `/admin/data-dat-cho`, đăng nhập bằng `ADMIN_PASSWORD`, thấy dòng vừa gửi là xong.
3. Làm tương tự với form ở `/doi-tac` rồi xem trong `/admin/data-nhuong-quyen`.

## Lưu ý
- Khách đã gửi form **trước** bản này chỉ được lưu trên trình duyệt của chính khách, nên không lấy lại được.
- Đăng nhập admin hiện vẫn dùng 1 mật khẩu chung (`ADMIN_PASSWORD`). Tài khoản riêng từng người và phân quyền nằm ở giai đoạn sau.
