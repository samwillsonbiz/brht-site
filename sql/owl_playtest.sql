-- Dedicated playtest signup table. Applied separately from the Next.js release.
begin;
create table public.owl_playtest (
  email text primary key check (length(email) between 3 and 254 and email = lower(btrim(email))),
  joined_at timestamptz not null default now()
);
alter table public.owl_playtest enable row level security;
revoke all on table public.owl_playtest from public, anon, authenticated, service_role;
grant insert (email), select (email) on public.owl_playtest to service_role;
comment on table public.owl_playtest is 'Rest of the Owl playtest invitations only. Intake through the BRHT server.';
notify pgrst, 'reload schema';
commit;
