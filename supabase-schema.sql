create table if not exists public.access_codes (
  id bigint generated always as identity primary key,
  username text not null unique,
  code_hash text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Jangan izinkan browser membaca atau mengubah tabel secara langsung.
alter table public.access_codes enable row level security;
revoke all on public.access_codes from anon, authenticated;
