-- Cudzymi oczami: pokoje, gracze, scenki i ruchy. Tabele są niedostępne dla przeglądarki; gra używa wyłącznie funkcji poniżej.
create table if not exists public.co_rooms (
  code text primary key,
  host_hash text not null,
  mode text not null check (mode in ('trener','gracze')),
  state jsonb not null default '{"phase":"lobby"}'::jsonb,
  batch integer not null default 0,
  host_seen timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.co_players (
  id uuid primary key default gen_random_uuid(),
  code text not null references public.co_rooms(code) on delete cascade,
  key_hash text not null unique,
  name text not null check (char_length(name) between 1 and 24),
  score integer not null default 0,
  game uuid,
  seek text,
  seek_at timestamptz,
  joined_at timestamptz not null default now(),
  seen_at timestamptz not null default now(),
  unique (code, name)
);
create table if not exists public.co_games (
  id uuid primary key default gen_random_uuid(),
  code text not null references public.co_rooms(code) on delete cascade,
  batch integer not null default 0,
  scene text not null check (char_length(scene) <= 40),
  seats uuid[] not null check (cardinality(seats) between 1 and 6),
  created_at timestamptz not null default now()
);
create table if not exists public.co_moves (
  game uuid not null references public.co_games(id) on delete cascade,
  step integer not null check (step between 0 and 99),
  seat integer not null check (seat between 0 and 5),
  data jsonb not null,
  at timestamptz not null default now(),
  primary key (game, step, seat)
);
create index if not exists co_games_code_idx on public.co_games (code, batch);
create index if not exists co_rooms_updated_idx on public.co_rooms (updated_at);
alter table public.co_rooms enable row level security;
alter table public.co_players enable row level security;
alter table public.co_games enable row level security;
alter table public.co_moves enable row level security;
revoke all on public.co_rooms, public.co_players, public.co_games, public.co_moves from anon, authenticated;
comment on table public.co_rooms is 'Cudzymi oczami: pokoje. Kasowane po 2 dniach bez ruchu.';

create or replace function public.co_hash(p text) returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(coalesce(p,''),'UTF8')),'hex');
$$;

create or replace function public.co_me(p_key text) returns public.co_players
language plpgsql security definer set search_path = '' as $$
declare p public.co_players;
begin
  select * into p from public.co_players where key_hash = public.co_hash(p_key);
  if p.id is not null and p.seen_at < now() - interval '6 seconds' then
    update public.co_players set seen_at = now() where id = p.id;
    update public.co_rooms set updated_at = now() where code = p.code and updated_at < now() - interval '10 minutes';
  end if;
  return p;
end $$;

create or replace function public.co_add_player(p_code text, p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_base text := left(regexp_replace(trim(coalesce(p_name,'')), '\s+', ' ', 'g'), 20); v_name text; v_key text := gen_random_uuid()::text; v_id uuid; i int := 1;
begin
  if v_base = '' then raise exception 'Wpisz imię lub pseudonim.'; end if;
  if (select count(*) from public.co_players where code = p_code) >= 120 then raise exception 'Pokój jest pełny.'; end if;
  v_name := v_base;
  loop
    begin
      insert into public.co_players (code, key_hash, name) values (p_code, public.co_hash(v_key), v_name) returning id into v_id;
      exit;
    exception when unique_violation then i := i + 1; v_name := v_base || ' ' || i; if i > 200 then raise; end if;
    end;
  end loop;
  return jsonb_build_object('player_id', v_id, 'player_key', v_key, 'name', v_name);
end $$;

create or replace function public.co_create(p_mode text, p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; c text; v_key text := gen_random_uuid()::text; v_player jsonb := '{}'::jsonb;
begin
  if p_mode not in ('trener','gracze') then raise exception 'Nieznany tryb gry.'; end if;
  delete from public.co_rooms where updated_at < now() - interval '2 days';
  if (select count(*) from public.co_rooms) > 2000 then raise exception 'Zbyt wiele otwartych pokoi. Spróbuj później.'; end if;
  loop
    c := '';
    for i in 1..5 loop c := c || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1); end loop;
    begin
      insert into public.co_rooms (code, host_hash, mode) values (c, public.co_hash(v_key), p_mode);
      exit;
    exception when unique_violation then null;
    end;
  end loop;
  if p_mode = 'gracze' then v_player := public.co_add_player(c, p_name); end if;
  return jsonb_build_object('code', c, 'host_key', v_key, 'mode', p_mode) || v_player;
end $$;

create or replace function public.co_join(p_code text, p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.co_rooms;
begin
  select * into r from public.co_rooms where code = upper(trim(p_code));
  if r.code is null then raise exception 'Nie ma pokoju o tym kodzie.'; end if;
  return jsonb_build_object('code', r.code, 'mode', r.mode) || public.co_add_player(r.code, p_name);
end $$;

create or replace function public.co_game_json(p_game uuid, p_player uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', g.id, 'scene', g.scene, 'batch', g.batch, 'seat', array_position(g.seats, p_player) - 1,
    'seats', (select jsonb_agg(case when s.id is null then null else jsonb_build_object('name', p.name, 'on', coalesce(p.seen_at > now() - interval '40 seconds' and p.game = g.id, false)) end order by s.n)
              from unnest(g.seats) with ordinality s(id, n) left join public.co_players p on p.id = s.id),
    'moves', coalesce((select jsonb_agg(jsonb_build_array(m.step, m.seat, m.data) order by m.step, m.seat) from public.co_moves m where m.game = g.id), '[]'::jsonb))
  from public.co_games g where g.id = p_game;
$$;

-- Telefon gracza. p_sig: skrót poprzedniej odpowiedzi; gdy nic się nie zmieniło, wraca tylko {same: true}.
create or replace function public.co_poll(p_key text, p_sig text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p public.co_players; r public.co_rooms; v jsonb; s text;
begin
  p := public.co_me(p_key);
  if p.id is null then return jsonb_build_object('gone', true); end if;
  select * into r from public.co_rooms where code = p.code;
  v := jsonb_build_object('name', p.name, 'score', p.score, 'mode', r.mode, 'state', r.state, 'batch', r.batch, 'seek', p.seek,
    'n', (select count(*) from public.co_players x where x.code = p.code and x.seen_at > now() - interval '40 seconds'),
    'game', case when p.game is null then null else public.co_game_json(p.game, p.id) end);
  s := md5(v::text);
  if s = p_sig then return jsonb_build_object('same', true); end if;
  return v || jsonb_build_object('sig', s);
end $$;

-- Ruch. Własny albo za partnera, którego nie ma (puste miejsce, wyjście ze scenki, brak połączenia ponad 40 sekund).
create or replace function public.co_move(p_key text, p_game uuid, p_step integer, p_seat integer, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p public.co_players; g public.co_games; v_who uuid;
begin
  p := public.co_me(p_key);
  if p.id is null then return jsonb_build_object('gone', true); end if;
  select * into g from public.co_games where id = p_game and code = p.code;
  if g.id is null or p.game is distinct from g.id or array_position(g.seats, p.id) is null then return jsonb_build_object('late', true); end if;
  if p_step not between 0 and 98 or p_seat not between 0 and cardinality(g.seats) - 1 or octet_length(p_data::text) > 500 then raise exception 'Nieprawidłowy ruch.'; end if;
  v_who := g.seats[p_seat + 1];
  if v_who is distinct from p.id and exists (select 1 from public.co_players x where x.id = v_who and x.game = g.id and x.seen_at > now() - interval '40 seconds') then return jsonb_build_object('busy', true); end if;
  insert into public.co_moves (game, step, seat, data) values (g.id, p_step, p_seat, case when v_who is distinct from p.id then p_data || '{"bot":1}'::jsonb else p_data - 'bot' end) on conflict do nothing;
  return jsonb_build_object('ok', found);
end $$;

-- Koniec scenki: punkty (0–100) naliczane tylko raz.
create or replace function public.co_finish(p_key text, p_game uuid, p_points integer, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p public.co_players; g public.co_games; n integer := least(100, greatest(0, coalesce(p_points, 0)));
begin
  p := public.co_me(p_key);
  if p.id is null then return jsonb_build_object('gone', true); end if;
  select * into g from public.co_games where id = p_game and code = p.code;
  if g.id is null or array_position(g.seats, p.id) is null then return jsonb_build_object('late', true); end if;
  if octet_length(p_data::text) > 500 then raise exception 'Za dużo danych.'; end if;
  insert into public.co_moves (game, step, seat, data) values (g.id, 99, array_position(g.seats, p.id) - 1, p_data || jsonb_build_object('p', n)) on conflict do nothing;
  if found then update public.co_players set score = score + n where id = p.id; end if;
  return jsonb_build_object('ok', true);
end $$;

-- Wyjście ze scenki (także „nie chcę tej scenki”): miejsce przejmuje komputer.
create or replace function public.co_quit(p_key text) returns void
language plpgsql security definer set search_path = '' as $$
declare p public.co_players;
begin
  p := public.co_me(p_key);
  update public.co_players set game = null, seek = null, seek_at = null where id = p.id;
end $$;

-- Scenka na własne życzenie, wolne miejsca dostaje komputer.
create or replace function public.co_solo(p_key text, p_scene text, p_n integer, p_seat integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p public.co_players; v_seats uuid[]; v_id uuid;
begin
  p := public.co_me(p_key);
  if p.id is null then return jsonb_build_object('gone', true); end if;
  if p_n not between 1 and 6 or p_seat not between 0 and p_n - 1 then raise exception 'Nieprawidłowa scenka.'; end if;
  if (select count(*) from public.co_games where code = p.code) > 5000 then raise exception 'W tym pokoju zagrano już zbyt wiele scenek. Załóż nowy pokój.'; end if;
  v_seats := array_fill(null::uuid, array[p_n]); v_seats[p_seat + 1] := p.id;
  insert into public.co_games (code, scene, seats) values (p.code, p_scene, v_seats) returning id into v_id;
  update public.co_players set game = v_id, seek = null, seek_at = null where id = p.id;
  return jsonb_build_object('id', v_id);
end $$;

-- Szukanie partnera w pokoju. Gdy ktoś już czeka, zaczyna się scenka, na którą czekał.
create or replace function public.co_seek(p_key text, p_scene text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p public.co_players; o public.co_players; v_id uuid;
begin
  p := public.co_me(p_key);
  if p.id is null then return jsonb_build_object('gone', true); end if;
  perform 1 from public.co_rooms where code = p.code for update;
  select * into p from public.co_players where id = p.id;
  if p.seek is null and p.game is not null and p_scene is null then return jsonb_build_object('id', p.game); end if;
  select * into o from public.co_players x where x.code = p.code and x.id <> p.id and x.seek is not null and x.seek_at > now() - interval '30 seconds' and x.seen_at > now() - interval '15 seconds' order by x.seek_at limit 1;
  if o.id is null then
    update public.co_players set game = null, seek = left(p_scene, 40), seek_at = now() where id = p.id;
    return jsonb_build_object('wait', true);
  end if;
  insert into public.co_games (code, scene, seats) values (p.code, o.seek, case when random() < 0.5 then array[p.id, o.id] else array[o.id, p.id] end) returning id into v_id;
  update public.co_players set game = v_id, seek = null, seek_at = null where id in (p.id, o.id);
  return jsonb_build_object('id', v_id);
end $$;

create or replace function public.co_leave(p_key text) returns void
language sql security definer set search_path = '' as $$ delete from public.co_players where key_hash = public.co_hash(p_key); $$;

create or replace function public.co_room(p_code text, p_host_key text) returns public.co_rooms
language plpgsql security definer set search_path = '' as $$
declare r public.co_rooms;
begin
  select * into r from public.co_rooms where code = upper(p_code) and host_hash = public.co_hash(p_host_key);
  if r.code is not null and r.host_seen < now() - interval '8 seconds' then update public.co_rooms set host_seen = now(), updated_at = now() where code = r.code; end if;
  return r;
end $$;

-- Trener uruchamia scenkę: losowe składy z osób obecnych, brakujące miejsca dostaje komputer.
create or replace function public.co_launch(p_code text, p_host_key text, p_scene text, p_n integer) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.co_rooms; v_ids uuid[]; v_total integer; v_groups integer; v_seats uuid[]; v_id uuid; v_batch integer; g integer; k integer;
begin
  r := public.co_room(p_code, p_host_key);
  if r.code is null then return jsonb_build_object('gone', true); end if;
  if p_n not between 1 and 6 then raise exception 'Nieprawidłowa scenka.'; end if;
  perform 1 from public.co_rooms where code = r.code for update;
  select array_agg(x.id order by random()) into v_ids from public.co_players x where x.code = r.code and x.seen_at > now() - interval '40 seconds';
  v_total := coalesce(cardinality(v_ids), 0);
  if v_total = 0 then raise exception 'Nikogo jeszcze nie ma w pokoju.'; end if;
  v_groups := ceil(v_total::numeric / p_n)::integer; v_batch := r.batch + 1;
  for g in 0..v_groups - 1 loop
    v_seats := array_fill(null::uuid, array[p_n]);
    for k in 0..p_n - 1 loop if g + k * v_groups < v_total then v_seats[k + 1] := v_ids[g + k * v_groups + 1]; end if; end loop;
    insert into public.co_games (code, batch, scene, seats) values (r.code, v_batch, p_scene, v_seats) returning id into v_id;
    update public.co_players set game = v_id, seek = null, seek_at = null where id = any(v_seats);
  end loop;
  update public.co_rooms set batch = v_batch, state = jsonb_build_object('phase', 'play', 'scene', p_scene), updated_at = now() where code = r.code;
  return jsonb_build_object('batch', v_batch, 'groups', v_groups);
end $$;

create or replace function public.co_state(p_code text, p_host_key text, p_state jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.co_rooms;
begin
  r := public.co_room(p_code, p_host_key);
  if r.code is null then return jsonb_build_object('gone', true); end if;
  if octet_length(p_state::text) > 4000 then raise exception 'Za dużo danych.'; end if;
  update public.co_rooms set state = p_state, updated_at = now() where code = r.code;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.co_host_poll(p_code text, p_host_key text, p_sig text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r public.co_rooms; v jsonb; s text;
begin
  r := public.co_room(p_code, p_host_key);
  if r.code is null then return jsonb_build_object('gone', true); end if;
  v := jsonb_build_object('mode', r.mode, 'state', r.state, 'batch', r.batch,
    'players', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'score', x.score, 'on', x.seen_at > now() - interval '40 seconds', 'busy', x.game is not null) order by x.joined_at) from public.co_players x where x.code = r.code), '[]'::jsonb),
    'games', coalesce((select jsonb_agg(public.co_game_json(g.id, null) order by g.created_at, g.id) from public.co_games g where g.code = r.code and g.batch = r.batch and r.batch > 0), '[]'::jsonb));
  s := md5(v::text);
  if s = p_sig then return jsonb_build_object('same', true); end if;
  return v || jsonb_build_object('sig', s);
end $$;

create or replace function public.co_kick(p_code text, p_host_key text, p_player uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.co_players x using public.co_rooms r
  where x.id = p_player and x.code = r.code and r.code = upper(p_code) and r.host_hash = public.co_hash(p_host_key);
$$;

revoke all on function public.co_hash(text), public.co_me(text), public.co_add_player(text,text), public.co_game_json(uuid,uuid), public.co_room(text,text), public.co_create(text,text), public.co_join(text,text), public.co_poll(text,text),
  public.co_move(text,uuid,integer,integer,jsonb), public.co_finish(text,uuid,integer,jsonb), public.co_quit(text), public.co_solo(text,text,integer,integer), public.co_seek(text,text), public.co_leave(text),
  public.co_launch(text,text,text,integer), public.co_state(text,text,jsonb), public.co_host_poll(text,text,text), public.co_kick(text,text,uuid) from public, anon, authenticated;
grant execute on function public.co_create(text,text), public.co_join(text,text), public.co_poll(text,text), public.co_move(text,uuid,integer,integer,jsonb), public.co_finish(text,uuid,integer,jsonb), public.co_quit(text),
  public.co_solo(text,text,integer,integer), public.co_seek(text,text), public.co_leave(text), public.co_launch(text,text,text,integer), public.co_state(text,text,jsonb), public.co_host_poll(text,text,text), public.co_kick(text,text,uuid) to anon, authenticated;

insert into platform.games (id, title, repo) values ('cudzymi-oczami', 'Cudzymi oczami', 'Cudzymi-oczami') on conflict (id) do nothing;
