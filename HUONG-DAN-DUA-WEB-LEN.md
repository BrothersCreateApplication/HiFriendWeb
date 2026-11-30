# Hi Friends Gaming – Bộ mã nguồn web (đóng gói 23/11/2026)

Đây là bản sạch của web, đã bỏ các file nháp (.bak), thư mục `node_modules`, `.next`, ảnh tham khảo trong `public/huongdan` và ảnh gốc nặng không còn dùng. Bản này đã được build thử thành công (Next.js 16.2.6).

## Cách 1: Đưa lên Vercel (khuyên dùng)
1. Tạo tài khoản tại vercel.com, chọn **Add New → Project**.
2. Đưa thư mục này lên GitHub rồi Import vào Vercel (hoặc dùng `npx vercel` trong thư mục này).
3. Vào **Settings → Environment Variables**, thêm:
   - `ADMIN_PASSWORD`: mật khẩu vào trang /admin
   - `TOKEN_SECRET`: chuỗi ngẫu nhiên dài (ít nhất 32 ký tự)
   - `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`: chỉ cần nếu dùng chức năng sửa nội dung trên web
4. Bấm **Deploy**. Thiếu `ADMIN_PASSWORD` hoặc `TOKEN_SECRET` thì bước build sẽ báo lỗi.

## Cách 2: Chạy trên máy chủ riêng (VPS có Node.js 20 trở lên)
```
npm ci
npm run build
npm run start -- -p 3000
```
Nhớ đặt các biến môi trường như trên trước khi build (xem file `.env.example`).

## Lưu ý
- Web có trang quản trị và API (`/admin`, `/api/...`) nên **không** chạy được trên hosting chỉ chứa HTML tĩnh; cần host hỗ trợ Node.js hoặc Vercel.
- Font Druk nằm trong `public/fonts`, font Inter tải tự động từ Google Fonts lúc build.
