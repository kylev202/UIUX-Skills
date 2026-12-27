-- Money is whole cents. Times are timestamptz. Text that must be unique ignoring case gets a lower() index.
create table studios (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 120)
);

create table users (
  id uuid primary key default gen_random_uuid(),
  email text not null check (length(email) <= 254),
  password_hash text not null,
  email_verified_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index users_email_key on users (lower(email));

create table memberships (
  studio_id uuid not null references studios (id) on delete cascade,
  user_id uuid not null references users (id) on delete cascade,
  role text not null check (role in ('member', 'staff', 'owner')),
  primary key (studio_id, user_id)
);
create index memberships_user_idx on memberships (user_id);

-- Only a hash of the session token is stored: someone who can read this table can't sign in with it.
create table sessions (
  token_hash bytea primary key,
  user_id uuid not null references users (id) on delete cascade,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index sessions_user_idx on sessions (user_id);

create table one_time_tokens (
  token_hash bytea primary key,
  user_id uuid not null references users (id) on delete cascade,
  purpose text not null check (purpose in ('verify_email', 'reset_password')),
  expires_at timestamptz not null
);
create index one_time_tokens_user_idx on one_time_tokens (user_id, purpose);

create table class_sessions (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references studios (id) on delete cascade,
  title text not null check (length(title) between 1 and 120),
  starts_at timestamptz not null,
  capacity int not null check (capacity between 1 and 500),
  price_cents int not null check (price_cents >= 0),
  currency text not null check (currency ~ '^[a-z]{3}$'),
  unique (studio_id, id)
);
create index class_sessions_list_idx on class_sessions (studio_id, starts_at, id);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null,
  class_id uuid not null,
  user_id uuid not null references users (id),
  status text not null check (status in ('held', 'confirmed', 'cancelled', 'expired')),
  amount_cents int not null check (amount_cents >= 0),
  currency text not null,
  hold_expires_at timestamptz,
  paid_at timestamptz,
  payment_ref text,
  created_at timestamptz not null default now(),
  check (status <> 'held' or hold_expires_at is not null),
  -- The pair makes a booking in studio A for a class in studio B impossible, whatever the code does.
  foreign key (studio_id, class_id) references class_sessions (studio_id, id)
);
-- One live booking per person per class.
create unique index bookings_one_live_idx on bookings (class_id, user_id) where status in ('held', 'confirmed');
create index bookings_list_idx on bookings (studio_id, created_at desc, id desc);
create index bookings_user_idx on bookings (user_id);
create index bookings_stale_hold_idx on bookings (hold_expires_at) where status = 'held';

create table idempotency_keys (
  user_id uuid not null references users (id) on delete cascade,
  key text not null check (length(key) between 8 and 200),
  request_hash bytea not null,
  booking_id uuid not null,
  response jsonb,
  created_at timestamptz not null default now(),
  primary key (user_id, key)
);

create table webhook_events (
  id text primary key,
  type text not null,
  received_at timestamptz not null default now()
);

create table jobs (
  id bigint generated always as identity primary key,
  kind text not null,
  payload jsonb not null,
  dedupe_key text unique,
  run_at timestamptz not null default now(),
  attempts int not null default 0,
  lease uuid,
  leased_until timestamptz,
  done_at timestamptz,
  failed_at timestamptz,
  last_error text
);
create index jobs_ready_idx on jobs (run_at) where done_at is null and failed_at is null;

create table rate_limits (
  key bytea not null,
  window_start timestamptz not null,
  count int not null,
  primary key (key, window_start)
);

create table audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  studio_id uuid,
  actor_id uuid,
  action text not null,
  detail jsonb not null default '{}'
);
