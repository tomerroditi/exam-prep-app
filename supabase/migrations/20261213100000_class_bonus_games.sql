-- Bonus games per class (docs/adr/0004). A bonus game is off until the class's teacher switches
-- it on; a row here is one game that is on for one class.
--   Teacher: switches bonus games on and off for their own classes.
--   Student: reads the bonus games of their own class, so a unit's page shows only those.
-- The catalogue of games is in code (src/games/registry.ts), like the catalogue of units
-- (docs/adr/0001), so game_id is checked for shape only.
create table public.class_bonus_games (
  class_id uuid not null references public.classes (id) on delete cascade,
  game_id text not null check (game_id ~ '^[a-z][a-z0-9-]{0,31}$'),
  created_at timestamptz not null default now(),
  primary key (class_id, game_id)
);
alter table public.class_bonus_games enable row level security;

-- owns_class requires an approved teacher, so rejecting a teacher cuts this off too.
create policy class_bonus_games_select on public.class_bonus_games for select to authenticated
using (public.owns_class(class_id) or public.is_enrolled_in(class_id));
create policy class_bonus_games_insert on public.class_bonus_games for insert to authenticated
with check (public.owns_class(class_id));
create policy class_bonus_games_delete on public.class_bonus_games for delete to authenticated
using (public.owns_class(class_id));

-- A row is a class and a game: it is added or removed, never changed.
revoke all on public.class_bonus_games from anon;
revoke insert, update on public.class_bonus_games from authenticated;
grant insert (class_id, game_id) on public.class_bonus_games to authenticated;
