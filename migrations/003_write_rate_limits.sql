create table if not exists write_rate_limits (
  bucket text not null,
  client_key text not null,
  window_start timestamptz not null,
  hit_count int not null default 0,
  primary key (bucket, client_key, window_start)
);

create index if not exists write_rate_limits_window_idx
  on write_rate_limits (window_start);
