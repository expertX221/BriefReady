create table public.br_projects(
 id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid() references auth.users on delete cascade,
 version bigint not null default 1, updated_at timestamptz not null default clock_timestamp(),
 body text not null check (octet_length(body) between 48 and 1500000));
create index br_by_owner on public.br_projects(owner_id,updated_at desc);
create table public.br_history(
 project uuid references public.br_projects on delete cascade, owner_id uuid not null references auth.users on delete cascade,
 version bigint not null, updated_at timestamptz not null, body text not null, primary key(project,version));
create table public.br_events(
 id bigint generated always as identity primary key, owner_id uuid not null references auth.users on delete cascade,
 happened timestamptz default clock_timestamp(), event text not null, project uuid);
create index br_event_owner on public.br_events(owner_id,happened desc);
create index br_history_owner on public.br_history(owner_id);
alter table public.br_projects enable row level security;
alter table public.br_history enable row level security;
alter table public.br_events enable row level security;
revoke all on public.br_projects,public.br_history,public.br_events from public,anon,authenticated;
grant select,delete on public.br_projects to authenticated;
grant insert(body),update(body) on public.br_projects to authenticated;
grant select on public.br_history,public.br_events to authenticated;
create policy own_projects on public.br_projects for all to authenticated using (owner_id=(select auth.uid())) with check(owner_id=(select auth.uid()));
create policy own_history on public.br_history for select to authenticated using (owner_id=(select auth.uid()));
create policy own_events on public.br_events for select to authenticated using (owner_id=(select auth.uid()));
create function br_private.track_project() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='DELETE' then
   if exists(select 1 from auth.users where id=old.owner_id) then
     insert into public.br_events(owner_id,event,project) values(old.owner_id,'Deleted',old.id);
   end if;
   return old;
 end if;
 perform pg_advisory_xact_lock(hashtext(new.owner_id::text));
 if (select count(*) from public.br_events where owner_id=new.owner_id and happened>now()-interval '1 minute')>=30 then raise exception 'Please wait a minute before saving again'; end if;
 if tg_op='INSERT' then
   if (select count(*) from public.br_projects where owner_id=new.owner_id)>=30 then raise exception 'Project limit reached';end if;
 else
   insert into public.br_history values(old.id,old.owner_id,old.version,old.updated_at,old.body);
   new.version:=old.version+1;
   delete from public.br_history where project=old.id and version<new.version-5;
 end if;
 new.updated_at:=clock_timestamp();
 insert into public.br_events(owner_id,event,project) values(new.owner_id,case when tg_op='INSERT' then 'Created' else 'Saved' end,new.id);
 return new;
end $$;
create trigger br_track before insert or update or delete on public.br_projects for each row execute function br_private.track_project();
alter publication supabase_realtime add table public.br_projects;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('br-files','br-files',false,8000000,array['application/octet-stream']);
create policy br_file_own on storage.objects for select to authenticated using(bucket_id='br-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy br_file_upload on storage.objects for insert to authenticated with check(bucket_id='br-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy br_file_remove on storage.objects for delete to authenticated using(bucket_id='br-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
create function public.br_close_account() returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or to_timestamp((auth.jwt()->>'iat')::bigint)<now()-interval '10 minutes' then raise exception 'Please sign in again first'; end if;
 if exists(select 1 from storage.objects where bucket_id='br-files' and (storage.foldername(name))[1]=auth.uid()::text) then raise exception 'Remove your private files first'; end if;
 delete from auth.users where id=auth.uid();
end $$;
revoke all on function public.br_close_account() from public,anon;
grant execute on function public.br_close_account() to authenticated;
