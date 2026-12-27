-- The second lock on the door. The code already filters by studio; this makes a forgotten filter return
-- nothing instead of another studio's data. "force" applies it to the table owner too.
--
-- nullif(..., '') matters: once a setting has been used in a connection, Postgres hands back '' (not null)
-- after the transaction ends, and ''::uuid is an error instead of "no rows".
create function app_studio() returns uuid language sql stable
  return nullif(current_setting('app.studio_id', true), '')::uuid;
create function app_user_id() returns uuid language sql stable
  return nullif(current_setting('app.user_id', true), '')::uuid;

alter table memberships enable row level security;
alter table memberships force row level security;
create policy memberships_wall on memberships
  using (user_id = app_user_id() or studio_id = app_studio())
  with check (studio_id = app_studio());

alter table class_sessions enable row level security;
alter table class_sessions force row level security;
create policy class_sessions_wall on class_sessions
  using (studio_id = app_studio()) with check (studio_id = app_studio());

alter table bookings enable row level security;
alter table bookings force row level security;
create policy bookings_wall on bookings
  using (studio_id = app_studio()) with check (studio_id = app_studio());

alter table idempotency_keys enable row level security;
alter table idempotency_keys force row level security;
create policy idempotency_keys_wall on idempotency_keys
  using (user_id = app_user_id()) with check (user_id = app_user_id());

alter table audit_log enable row level security;
alter table audit_log force row level security;
create policy audit_log_read on audit_log for select using (studio_id = app_studio());
create policy audit_log_write on audit_log for insert with check (studio_id is null or studio_id = app_studio());

-- Least privilege: only what the code uses. The audit log can be added to, never edited.
grant usage on schema public to app_user;
grant select on studios to app_user;
grant select, insert, update on users to app_user;
grant select, insert, update, delete on memberships, sessions, one_time_tokens, rate_limits to app_user;
grant select, insert, update on class_sessions, bookings, idempotency_keys, jobs to app_user;
grant select, insert on webhook_events, audit_log to app_user;
