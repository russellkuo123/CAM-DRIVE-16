-- Neon Mirror Drive 跨電腦帳號、排行榜與 1v1 對戰資料庫結構 (貼至 Supabase SQL Editor 執行即可)

create table if not exists public.players (
  account_id text primary key,
  nickname text not null,
  pin text default '',
  total_km double precision default 0,
  unlocked_level integer default 1,
  cleared_levels jsonb default '[]'::jsonb,
  selected_theme_id text default 'classic_neon',
  best_endless_oneway_km double precision default 0,
  best_endless_oneway_time_s double precision default 0,
  best_endless_twoway_km double precision default 0,
  best_endless_twoway_time_s double precision default 0,
  best_10km_time_s double precision,
  updated_at timestamptz default now()
);

alter table public.players enable row level security;

create policy "Allow public read players"
  on public.players for select using (true);

create policy "Allow public insert players"
  on public.players for insert with check (true);

create policy "Allow public update players"
  on public.players for update using (true);

-- 1v1 對戰房間資料表
create table if not exists public.rooms (
  room_code text primary key,
  host_id text not null,
  host_name text not null,
  guest_id text,
  guest_name text,
  distance_km integer default 5,
  two_way boolean default false,
  traffic_density double precision default 1.0,
  hearts integer default 3,
  status text default 'waiting',
  host_dist_m double precision default 0,
  guest_dist_m double precision default 0,
  host_hearts integer default 3,
  guest_hearts integer default 3,
  winner_id text,
  updated_at timestamptz default now()
);

alter table public.rooms enable row level security;

create policy "Allow public read rooms"
  on public.rooms for select using (true);

create policy "Allow public insert rooms"
  on public.rooms for insert with check (true);

create policy "Allow public update rooms"
  on public.rooms for update using (true);

-- 1v1 房間進階欄位（準備狀態、視訊快照、車道位置、陣亡狀態）
alter table public.rooms add column if not exists host_ready boolean default false;
alter table public.rooms add column if not exists guest_ready boolean default false;
alter table public.rooms add column if not exists host_x double precision default 1.8;
alter table public.rooms add column if not exists guest_x double precision default -1.8;
alter table public.rooms add column if not exists host_cam text;
alter table public.rooms add column if not exists guest_cam text;
alter table public.rooms add column if not exists host_dead boolean default false;
alter table public.rooms add column if not exists guest_dead boolean default false;
alter table public.rooms add column if not exists seed integer default 12345;
alter table public.rooms add column if not exists host_speed double precision default 360;
alter table public.rooms add column if not exists guest_speed double precision default 360;

-- 玩家星星與已兌換皮膚欄位
alter table public.players add column if not exists stars integer default 0;
alter table public.players add column if not exists unlocked_themes jsonb default '["classic_neon"]'::jsonb;

-- 1v1 房間地圖類型欄位
alter table public.rooms add column if not exists map_type text default 'city';
