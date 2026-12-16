begin;

create unique index if not exists one_pending_membership_per_member
  on public.memberships(user_id) where status = 'PENDING';

create or replace function public.save_confirmed_signup_plan()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- Treat signup metadata as a request only. Never trust it for status, price or role.
  insert into public.memberships (user_id, plan_id, status)
  select new.id, p.id, 'PENDING'
  from public.membership_plans p
  where p.id::text = (new.raw_user_meta_data ->> 'signup_plan_id')
    and p.is_active
    and exists (select 1 from public.profiles where id = new.id and role = 'MEMBER')
    and not exists (select 1 from public.memberships where user_id = new.id)
  on conflict (user_id) where status = 'PENDING' do nothing;
  return new;
end;
$$;

revoke execute on function public.save_confirmed_signup_plan() from public, anon, authenticated;
create or replace trigger gym_confirm_signup_plan
  after update of email_confirmed_at on auth.users
  for each row when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute function public.save_confirmed_signup_plan();

commit;
