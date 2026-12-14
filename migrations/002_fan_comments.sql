create table if not exists fan_comments (
  id bigserial primary key,
  athlete_id text not null,
  visitor_id text not null,
  display_name text not null,
  body text not null,
  created_at timestamptz not null default now(),
  constraint fan_comments_name_len check (char_length(display_name) between 1 and 40),
  constraint fan_comments_body_len check (char_length(body) between 1 and 500)
);

create index if not exists fan_comments_athlete_created_idx
  on fan_comments (athlete_id, created_at desc);

create index if not exists fan_comments_visitor_idx
  on fan_comments (visitor_id, created_at desc);
