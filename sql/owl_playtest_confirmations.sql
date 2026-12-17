-- Apply once after owl_playtest.sql. Each unique registration is its own queue entry.
begin;
alter table public.owl_playtest
  add column confirmation_id uuid not null unique default gen_random_uuid(),
  add column confirmation_sent_at timestamptz,
  add column confirmation_next_at timestamptz not null default now(),
  add column confirmation_attempts integer not null default 0;
create index owl_pending_confirmations on public.owl_playtest (confirmation_next_at, joined_at)
  where confirmation_sent_at is null and confirmation_attempts < 6;
comment on table public.owl_playtest is 'Rest of the Owl playtest confirmations and invitations only.';
grant select (joined_at, confirmation_id, confirmation_sent_at, confirmation_next_at, confirmation_attempts),
  update (confirmation_sent_at, confirmation_next_at, confirmation_attempts)
  on public.owl_playtest to service_role;

-- Atomically lease one address. Calls never accept addresses or free-form mail content.
create function public.owl_claim_confirmation()
returns jsonb language sql security invoker set search_path = '' as $$
  with candidate as (
    select confirmation_id from public.owl_playtest
    where confirmation_sent_at is null and confirmation_next_at <= now()
      and confirmation_attempts < 6
    order by confirmation_next_at, joined_at
    limit 1 for update skip locked
  )
  update public.owl_playtest as o
    set confirmation_attempts = confirmation_attempts + 1,
        confirmation_next_at = now() + interval '15 minutes' * (1 << confirmation_attempts)
  from candidate c
  where o.confirmation_id = c.confirmation_id
  returning jsonb_build_object('id', o.confirmation_id, 'to', o.email);
$$;

-- Replaying a receipt is safe, including after the signup has been removed.
create function public.owl_finish_confirmation(receipt uuid)
returns void language sql security invoker set search_path = '' as $$
  update public.owl_playtest set confirmation_sent_at = now()
  where confirmation_id = receipt and confirmation_sent_at is null and confirmation_attempts > 0;
$$;

revoke execute on function public.owl_claim_confirmation(), public.owl_finish_confirmation(uuid)
  from public, anon, authenticated;
grant execute on function public.owl_claim_confirmation(), public.owl_finish_confirmation(uuid)
  to service_role;
notify pgrst, 'reload schema';
commit;
