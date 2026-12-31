create schema br_private;
revoke all on schema br_private from public, anon, authenticated;
create table br_private.settings (singleton boolean primary key check(singleton), token_hash bytea not null);
create table br_private.reviews (
 id text primary key, owner_hash bytea not null, expires bigint not null,
 ciphertext text not null, replies jsonb not null default '[]'
);
alter table br_private.settings enable row level security;
alter table br_private.reviews enable row level security;
revoke all on all tables in schema br_private from public, anon, authenticated;
create function public.br_review(rid text, operation text, owner_token text, access_key text, payload text, hours int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 t bigint := floor(extract(epoch from clock_timestamp())*1000);
 r br_private.reviews%rowtype;
 own boolean;
begin
 if not exists(select 1 from br_private.settings where token_hash=sha256(convert_to(access_key,'UTF8'))) then return jsonb_build_object('code',403); end if;
 if rid is null or rid !~ '^[a-f0-9]{48}$' then return jsonb_build_object('code',400); end if;
 delete from br_private.reviews where expires <= t;
 if operation in ('create','reply') and (payload is null or length(payload) not between 24 and 90000 or payload ~ '[^A-Za-z0-9+/=]') then return jsonb_build_object('code',400); end if;
 if operation='create' then
   if hours is null or hours not in (1,6,24) or owner_token is null or owner_token !~ '^[a-f0-9]{48}$' then return jsonb_build_object('code',400); end if;
   if (select count(*) from br_private.reviews)>=100 then return jsonb_build_object('code',503); end if;
   insert into br_private.reviews(id,owner_hash,expires,ciphertext) values(rid,sha256(convert_to(owner_token,'UTF8')),t+hours*3600000,payload);
   return jsonb_build_object('code',201,'until',t+hours*3600000);
 end if;
 select * into r from br_private.reviews where id=rid and expires>t for update;
 if not found then return jsonb_build_object('code',410); end if;
 own := r.owner_hash=sha256(convert_to(owner_token,'UTF8'));
 if operation='read' then
   if own then return jsonb_build_object('code',200,'replies',r.replies); end if;
   return jsonb_build_object('code',200,'box',r.ciphertext,'until',r.expires);
 elsif operation='revoke' and own then
   delete from br_private.reviews where id=rid;
   return jsonb_build_object('code',200);
 elsif operation='reply' and jsonb_array_length(r.replies)<10 then
   t:=greatest(t,1+(r.replies->-1->>'at')::bigint);
   update br_private.reviews set replies=r.replies||jsonb_build_array(jsonb_build_object('box',payload,'at',t)) where id=rid;
   return jsonb_build_object('code',201);
 end if;
 return jsonb_build_object('code',400);
end $$;
revoke all on function public.br_review(text,text,text,text,text,int) from public,anon,authenticated;
grant execute on function public.br_review(text,text,text,text,text,int) to anon;
