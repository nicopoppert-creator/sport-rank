create table if not exists visitor_rankings (
  id bigserial primary key,
  visitor_id text not null,
  display_name text not null,
  athlete_ids text[] not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint visitor_rankings_visitor_unique unique (visitor_id),
  constraint visitor_rankings_name_len check (char_length(display_name) between 1 and 40),
  constraint visitor_rankings_list_len check (
    cardinality(athlete_ids) between 1 and 10
  )
);

create index if not exists visitor_rankings_updated_at_idx
  on visitor_rankings (updated_at desc);
