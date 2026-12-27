-- Run once per server, as an admin. The app's role owns nothing and can't skip row-level security.
do $$ begin
  if not exists (select from pg_roles where rolname = 'app_user') then
    create role app_user login nosuperuser nobypassrls nocreatedb nocreaterole;
  end if;
end $$;
