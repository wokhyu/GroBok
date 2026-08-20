-- Lược đồ kho file dùng chung của GroBok.
--
-- Chạy trong SQL Editor của Supabase. File này chỉ dựng phần kho file; phần
-- còn lại của app (sách, ghi chép, bài đăng, câu lạc bộ) sẽ có lược đồ riêng
-- khi làm nốt G13.
--
-- Cách chia: metadata nằm ở Postgres, nội dung file nằm ở kho đối tượng
-- (Cloudflare R2). Postgres không bao giờ giữ byte của file — nó chỉ giữ chuỗi
-- băm, kích thước và khoá trỏ sang R2. Xem `src/lib/khoFile.ts` để biết cùng
-- những luật này được tính ở phía trình duyệt như thế nào.

-- ---------------------------------------------------------------------------
-- Bảng nội dung, đánh khoá bằng chuỗi băm SHA-256 của chính file.
-- Hai người tải lên cùng một cuốn thì ra cùng một hàng: kho chỉ giữ một bản.
-- ---------------------------------------------------------------------------
create table if not exists file_kho (
  hash        text primary key check (hash ~ '^[0-9a-f]{64}$'),
  so_byte     bigint not null check (so_byte > 0 and so_byte <= 52428800),
  dinh_dang   text not null check (dinh_dang in ('epub', 'pdf')),
  -- Khoá của đối tượng trong R2, dựng bằng `duongDanKho()` phía client.
  duong_dan   text not null unique,
  tao_luc     timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Ai đang giữ file nào. Nhiều người cùng giữ một nội dung là chuyện thường,
-- nên hạn mức đếm theo bảng này còn nội dung chỉ xoá khi không còn ai giữ.
-- ---------------------------------------------------------------------------
create table if not exists file_so_huu (
  hash      text not null references file_kho (hash) on delete cascade,
  nguoi_id  uuid not null references auth.users (id) on delete cascade,
  -- Tên sách lúc chia sẻ, giữ lại để liệt kê mà không phải nối bảng sách.
  ten       text not null,
  so_byte   bigint not null,
  tao_luc   timestamptz not null default now(),
  primary key (hash, nguoi_id)
);

create index if not exists file_so_huu_nguoi_idx on file_so_huu (nguoi_id);

-- Số byte mỗi người đang chiếm, để vẽ thanh hạn mức trong app.
create or replace view han_muc_nguoi_dung as
select
  nguoi_id,
  sum(so_byte)::bigint as da_dung,
  count(*)::int as so_file
from file_so_huu
group by nguoi_id;

-- ---------------------------------------------------------------------------
-- Hạn mức 2GB mỗi người. Đặt ở đây chứ không chỉ ở client: client sửa được,
-- còn đây là chỗ duy nhất chặn được thật.
-- ---------------------------------------------------------------------------
create or replace function kiem_tra_han_muc() returns trigger
language plpgsql as $$
declare
  da_dung bigint;
  han_muc constant bigint := 2147483648;
begin
  select coalesce(sum(so_byte), 0) into da_dung
  from file_so_huu
  where nguoi_id = new.nguoi_id;

  if da_dung + new.so_byte > han_muc then
    raise exception 'Hết hạn mức: đã dùng % byte trên % byte', da_dung, han_muc
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger if exists file_so_huu_han_muc on file_so_huu;
create trigger file_so_huu_han_muc
  before insert on file_so_huu
  for each row execute function kiem_tra_han_muc();

-- ---------------------------------------------------------------------------
-- Dọn nội dung không còn ai giữ.
--
-- Xoá hàng trong Postgres không xoá đối tượng trong R2, nên chỗ nào cần xoá
-- thì ghi vào hàng đợi; một tác vụ chạy nền đọc hàng đợi rồi gọi R2 xoá thật.
-- Làm hai bước như vậy để lúc gọi R2 hỏng thì khoá không bị bỏ quên mãi.
-- ---------------------------------------------------------------------------
create table if not exists file_cho_xoa (
  duong_dan     text primary key,
  danh_dau_luc  timestamptz not null default now(),
  da_xoa_luc    timestamptz
);

create or replace function don_file_khong_chu() returns trigger
language plpgsql as $$
declare
  con_ai int;
  duong text;
begin
  select count(*) into con_ai from file_so_huu where hash = old.hash;
  if con_ai = 0 then
    delete from file_kho where hash = old.hash returning duong_dan into duong;
    if duong is not null then
      insert into file_cho_xoa (duong_dan) values (duong)
      on conflict (duong_dan) do nothing;
    end if;
  end if;
  return old;
end;
$$;

drop trigger if exists file_so_huu_don_rac on file_so_huu;
create trigger file_so_huu_don_rac
  after delete on file_so_huu
  for each row execute function don_file_khong_chu();

-- ---------------------------------------------------------------------------
-- Phân quyền.
--
-- Nhóm còn nhỏ và kín nên mọi thành viên đã đăng nhập đều đọc được danh sách
-- file; ghi thì chỉ ghi được dòng mang tên chính mình. Khi mở rộng ra nhiều
-- câu lạc bộ, siết `select` của `file_so_huu` lại theo bảng thành viên nhóm.
-- ---------------------------------------------------------------------------
alter table file_kho enable row level security;
alter table file_so_huu enable row level security;
alter table file_cho_xoa enable row level security;

drop policy if exists file_kho_doc on file_kho;
create policy file_kho_doc on file_kho
  for select to authenticated using (true);

drop policy if exists file_kho_them on file_kho;
create policy file_kho_them on file_kho
  for insert to authenticated with check (true);

drop policy if exists file_so_huu_doc on file_so_huu;
create policy file_so_huu_doc on file_so_huu
  for select to authenticated using (true);

drop policy if exists file_so_huu_ghi on file_so_huu;
create policy file_so_huu_ghi on file_so_huu
  for insert to authenticated with check (nguoi_id = auth.uid());

drop policy if exists file_so_huu_xoa on file_so_huu;
create policy file_so_huu_xoa on file_so_huu
  for delete to authenticated using (nguoi_id = auth.uid());

-- Hàng đợi xoá là việc của tác vụ nền chạy bằng service key, không ai khác
-- được đụng vào; bật RLS mà không viết policy nào là đủ để chặn.
