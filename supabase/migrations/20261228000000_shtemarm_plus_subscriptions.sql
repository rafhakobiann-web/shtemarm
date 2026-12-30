-- Shtemarm Plus subscription foundation.
-- Provider-neutral schema only: no checkout, recurring charge, or paid access is enabled.
-- Proposed prices are stored as inactive catalog entries until costs, provider terms,
-- legal/business requirements, and the final price are confirmed.

begin;

create table if not exists public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code in ('plus_monthly', 'plus_yearly')),
  name text not null,
  billing_interval text not null check (billing_interval in ('month', 'year')),
  amount_amd integer not null check (amount_amd > 0),
  currency text not null default 'AMD' check (currency = 'AMD'),
  included_features jsonb not null default '[]'::jsonb
    check (jsonb_typeof(included_features) = 'array'),
  is_active boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_id uuid not null references public.subscription_plans(id) on delete restrict,
  provider text not null check (provider in ('cycle', 'ameria', 'manual')),
  provider_customer_id text,
  provider_subscription_id text,
  status text not null default 'pending'
    check (status in ('pending', 'active', 'past_due', 'canceled', 'expired')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  canceled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    current_period_start is null or current_period_end is null
    or current_period_end > current_period_start
  )
);

create unique index if not exists user_subscriptions_provider_subscription_uidx
  on public.user_subscriptions(provider, provider_subscription_id)
  where provider_subscription_id is not null;

create unique index if not exists user_subscriptions_one_current_per_user_uidx
  on public.user_subscriptions(user_id)
  where status in ('active', 'past_due');

create index if not exists user_subscriptions_user_status_idx
  on public.user_subscriptions(user_id, status);

create table if not exists public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subscription_id uuid references public.user_subscriptions(id) on delete set null,
  provider text not null check (provider in ('cycle', 'ameria', 'manual')),
  provider_payment_id text,
  amount_amd integer not null check (amount_amd > 0),
  currency text not null default 'AMD' check (currency = 'AMD'),
  status text not null default 'pending'
    check (status in ('pending', 'succeeded', 'failed', 'refunded')),
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

create unique index if not exists payment_transactions_provider_payment_uidx
  on public.payment_transactions(provider, provider_payment_id)
  where provider_payment_id is not null;

create index if not exists payment_transactions_user_created_idx
  on public.payment_transactions(user_id, created_at desc);

create table if not exists public.subscription_webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('cycle', 'ameria')),
  provider_event_id text not null,
  event_type text not null,
  payload_sha256 text not null check (payload_sha256 ~ '^[a-f0-9]{64}$'),
  processing_status text not null default 'pending'
    check (processing_status in ('pending', 'processed', 'failed')),
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  error_code text,
  unique (provider, provider_event_id)
);

-- Public users can only see currently offered plans, plus a plan attached to
-- their own existing subscription. Proposed plans remain hidden while inactive.
alter table public.subscription_plans enable row level security;
alter table public.user_subscriptions enable row level security;
alter table public.payment_transactions enable row level security;
alter table public.subscription_webhook_events enable row level security;

revoke all on table public.subscription_plans from public, anon, authenticated;
revoke all on table public.user_subscriptions from public, anon, authenticated;
revoke all on table public.payment_transactions from public, anon, authenticated;
revoke all on table public.subscription_webhook_events from public, anon, authenticated;

grant select on table public.subscription_plans to anon, authenticated;
grant select on table public.user_subscriptions to authenticated;
grant select on table public.payment_transactions to authenticated;
grant all on table public.subscription_plans to service_role;
grant all on table public.user_subscriptions to service_role;
grant all on table public.payment_transactions to service_role;
grant all on table public.subscription_webhook_events to service_role;

drop policy if exists "Public can read active subscription plans" on public.subscription_plans;
create policy "Public can read active subscription plans"
  on public.subscription_plans for select
  to anon, authenticated
  using (
    is_active
    or exists (
      select 1
      from public.user_subscriptions s
      where s.plan_id = subscription_plans.id
        and s.user_id = (select auth.uid())
    )
  );

drop policy if exists "Users can read their own subscriptions" on public.user_subscriptions;
create policy "Users can read their own subscriptions"
  on public.user_subscriptions for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users can read their own payment history" on public.payment_transactions;
create policy "Users can read their own payment history"
  on public.payment_transactions for select
  to authenticated
  using (user_id = (select auth.uid()));

-- Client roles receive no write policies or write grants. All state transitions
-- must be performed by a verified server-side provider webhook or trusted admin.
create or replace function public.current_user_has_plus()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.user_subscriptions s
    where s.user_id = (select auth.uid())
      and s.status = 'active'
      and (s.current_period_start is null or s.current_period_start <= pg_catalog.now())
      and (s.current_period_end is null or s.current_period_end > pg_catalog.now())
  );
$function$;

revoke all on function public.current_user_has_plus() from public, anon;
grant execute on function public.current_user_has_plus() to authenticated;

comment on table public.subscription_plans is
  'Shtemarm Plus plan catalog. is_active=false keeps proposed plans hidden until explicitly approved.';
comment on table public.user_subscriptions is
  'Provider-neutral subscription state. Browser clients are read-only; trusted server code owns all writes.';
comment on table public.payment_transactions is
  'Minimal payment ledger; never store card numbers, CVV, secrets, or raw provider payloads.';
comment on table public.subscription_webhook_events is
  'Webhook idempotency ledger. Service-role-only; store payload hash, not raw payload.';
comment on function public.current_user_has_plus() is
  'Returns whether the authenticated user currently has an active Shtemarm Plus subscription.';

-- Initial price proposals only. Both remain inactive until explicitly approved.
insert into public.subscription_plans
  (code, name, billing_interval, amount_amd, currency, included_features, is_active, sort_order)
values
  (
    'plus_monthly',
    'Shtemarm Plus — Ամսական',
    'month',
    990,
    'AMD',
    '["ai_tutor","advanced_exams","result_analytics","personal_progress"]'::jsonb,
    false,
    10
  ),
  (
    'plus_yearly',
    'Shtemarm Plus — Տարեկան',
    'year',
    7990,
    'AMD',
    '["ai_tutor","advanced_exams","result_analytics","personal_progress"]'::jsonb,
    false,
    20
  )
on conflict (code) do nothing;

commit;
