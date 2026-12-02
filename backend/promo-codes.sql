create table if not exists public.promo_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  reward_stars integer not null check (reward_stars > 0),
  max_activations integer not null check (max_activations > 0),
  activations_count integer not null default 0 check (activations_count >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.promo_claims (
  id uuid primary key default gen_random_uuid(),
  promo_code_id uuid not null references public.promo_codes(id),
  telegram_user_id bigint not null,
  username text,
  first_name text,
  code text not null,
  reward_stars integer not null check (reward_stars > 0),
  status text not null default 'pending'
    check (status in ('pending', 'completed', 'declined')),
  created_at timestamptz not null default now(),
  processed_at timestamptz,
  unique (promo_code_id, telegram_user_id)
);

create index if not exists promo_claims_user_idx
  on public.promo_claims(telegram_user_id);

create index if not exists promo_claims_status_idx
  on public.promo_claims(status);

alter table public.promo_codes enable row level security;
alter table public.promo_claims enable row level security;

revoke all on public.promo_codes from public, anon, authenticated;
revoke all on public.promo_claims from public, anon, authenticated;

grant all on public.promo_codes to service_role;
grant all on public.promo_claims to service_role;

create or replace function public.redeem_promo_code(
  p_telegram_id bigint,
  p_username text,
  p_first_name text,
  p_code text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_promo public.promo_codes%rowtype;
  v_claim_id uuid;
begin
  select *
  into v_promo
  from public.promo_codes
  where code = upper(trim(p_code))
  for update;

  if not found then
    return jsonb_build_object('success', false, 'error', 'invalid_code');
  end if;

  if not v_promo.is_active then
    return jsonb_build_object('success', false, 'error', 'inactive_code');
  end if;

  if exists (
    select 1
    from public.promo_claims
    where promo_code_id = v_promo.id
      and telegram_user_id = p_telegram_id
  ) then
    return jsonb_build_object('success', false, 'error', 'already_used');
  end if;

  if v_promo.activations_count >= v_promo.max_activations then
    return jsonb_build_object('success', false, 'error', 'limit_reached');
  end if;

  insert into public.promo_claims (
    promo_code_id,
    telegram_user_id,
    username,
    first_name,
    code,
    reward_stars
  )
  values (
    v_promo.id,
    p_telegram_id,
    p_username,
    p_first_name,
    v_promo.code,
    v_promo.reward_stars
  )
  returning id into v_claim_id;

  update public.promo_codes
  set activations_count = activations_count + 1
  where id = v_promo.id;

  return jsonb_build_object(
    'success', true,
    'claim_id', v_claim_id,
    'code', v_promo.code,
    'reward_stars', v_promo.reward_stars
  );
end;
$$;

revoke all on function public.redeem_promo_code(bigint, text, text, text)
  from public, anon, authenticated;

grant execute on function public.redeem_promo_code(bigint, text, text, text)
  to service_role;
