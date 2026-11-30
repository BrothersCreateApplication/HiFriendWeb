-- Hi Friends – 2 kho data khách RIÊNG BIỆT (chốt 26/11/2026)
--   1. franchise_leads : data nhượng quyền (nhà đầu tư)
--   2. game_bookings   : data đặt chỗ chơi game (khách chơi)
-- Hai bảng không gộp chung. Cách chạy: Supabase > SQL Editor > New query > dán toàn bộ file này > Run.
-- Chạy lại nhiều lần không sao (dùng "if not exists").

create table if not exists public.franchise_leads (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  name          text not null,
  phone         text,
  email         text,
  form          text not null,           -- form nào gửi (VD "Đăng ký nhượng quyền")
  page          text,                    -- đường dẫn trang gửi form
  model         text,                    -- mô hình quan tâm
  area          text,                    -- khu vực đầu tư
  budget        text,                    -- ngân sách dự kiến
  company       text,                    -- công ty / thương hiệu (form hợp tác)
  message       text,
  utm_source    text,
  utm_medium    text,
  utm_campaign  text,
  landing_page  text,                    -- trang đầu tiên khách vào web
  status        text not null default 'Mới',
  owner         text,                    -- người phụ trách
  callback_date date,                    -- hẹn gọi lại
  note          text,                    -- ghi chú nội bộ
  history       jsonb not null default '[]'::jsonb,
  constraint franchise_contact_chk check (phone is not null or email is not null)
);

create index if not exists franchise_leads_created_idx on public.franchise_leads (created_at desc);
create index if not exists franchise_leads_status_idx  on public.franchise_leads (status);

create table if not exists public.game_bookings (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  name          text not null,
  phone         text not null,
  email         text,
  form          text not null,           -- "Đặt chỗ" hoặc "Gửi tin nhắn (Chơi game)"
  page          text,
  branch        text,                    -- tên chi nhánh (Hồng Lạc, Tô Hiệu, Song Hành, Tỉnh Lộ 10)
  zone          text,                    -- khu máy
  machines      integer,
  visit_date    date,
  visit_time    text,
  message       text,
  utm_source    text,
  utm_medium    text,
  utm_campaign  text,
  landing_page  text,
  status        text not null default 'Mới',
  note          text,
  history       jsonb not null default '[]'::jsonb
);

create index if not exists game_bookings_created_idx on public.game_bookings (created_at desc);
create index if not exists game_bookings_visit_idx   on public.game_bookings (visit_date);
create index if not exists game_bookings_branch_idx  on public.game_bookings (branch);

-- Bật Row Level Security và KHÔNG tạo policy nào: chỉ server của web (dùng service key) đọc/ghi được.
-- Không ai đọc được data khách bằng khoá public (anon).
alter table public.franchise_leads enable row level security;
alter table public.game_bookings  enable row level security;

-- ===== Bài viết + thư viện ảnh của trang admin (26/11/2026) =====
-- Bảng bài viết: mỗi dòng là 1 bài, toàn bộ nội dung nằm trong cột data (jsonb).
-- Bảng còn trống thì web dùng các bài có sẵn trong src/data/articles.ts; lần lưu đầu tiên ở admin sẽ chép các bài đó vào đây.
create table if not exists public.posts (
  id          bigint primary key,
  section     text not null check (section in ('tin-tuc', 'esport')),
  slug        text not null,
  published   boolean not null default false,
  date        date not null,
  data        jsonb not null,
  updated_at  timestamptz not null default now(),
  unique (section, slug)
);
alter table public.posts enable row level security;

-- Kho ảnh công khai "media" (ảnh tải lên từ trang admin)
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

-- ===== Cài đặt website (26/11/2026) =====
-- Mỗi dòng là 1 mục: branches, notices, site, home, pages, menu, redirects, staff, logs (nội dung jsonb).
create table if not exists public.site_settings (
  key         text primary key,
  data        jsonb not null,
  updated_at  timestamptz not null default now()
);
alter table public.site_settings enable row level security;
