-- Per-IP quota for anonymous feedback. The browser-supplied clientId can be
-- rotated, so this server-observed key limits visitors that change it.
-- 20/day per IP leaves room for a school network sharing one address.
create or replace function public.reserve_feedback_ip_submission(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $feedback_ip_quota$
declare
  v_day timestamptz := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
  v_key text;
  v_used integer;
begin
  if p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{64}$' then
    return false;
  end if;
  v_key := 'ip:' || p_ip_hash;
  perform pg_catalog.pg_advisory_xact_lock(14477, 16595);
  insert into public.feedback_request_counters(bucket, period_start, used)
    values (v_key, v_day, 0)
    on conflict (bucket, period_start) do nothing;
  select used into v_used from public.feedback_request_counters
    where bucket = v_key and period_start = v_day;
  if v_used >= 20 then
    return false;
  end if;
  update public.feedback_request_counters set used = used + 1
    where bucket = v_key and period_start = v_day;
  return true;
end;
$feedback_ip_quota$;
revoke all on function public.reserve_feedback_ip_submission(text)
  from public, anon, authenticated;
grant execute on function public.reserve_feedback_ip_submission(text)
  to service_role;
comment on function public.reserve_feedback_ip_submission(text)
  is 'Service-role-only per-IP quota for anonymous visitor feedback (20/day)';
