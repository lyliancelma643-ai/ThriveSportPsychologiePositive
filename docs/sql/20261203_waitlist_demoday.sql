-- Démoday UdeM (4 décembre 2026) : page /demoday → public.waitlist
-- Ajouts seulement : aucune colonne ni politique supprimée ou renommée.
-- La politique d'insertion `waitlist_public_insert` (anon : insert seulement,
-- consentement obligatoire) reste inchangée ; la lecture reste SUPER_ADMIN.

begin;

alter table public.waitlist
  add column if not exists last_name    text,
  add column if not exists interets     text[],
  add column if not exists quartier     text,
  add column if not exists b2b          boolean not null default false,
  add column if not exists role         text,
  add column if not exists organisation text,
  add column if not exists consent_at   timestamptz;

alter table public.waitlist drop constraint if exists waitlist_interets_valid;
alter table public.waitlist add constraint waitlist_interets_valid
  check (interets is null or interets <@ array['app', 'groupe', 'individuel', 'complet']::text[]);

-- Courriel déjà inscrit : l'index unique empêcherait l'inscription du Démoday.
-- On complète alors la fiche existante, sans toucher au prénom, au téléphone ni
-- au suivi. L'ancienne source est conservée dans les notes. Le public ne lit
-- toujours rien et ne reçoit aucune information sur l'existence du courriel.
create or replace function private.waitlist_demoday()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.source = 'demoday-2026-12-04' and new.consent then
    new.consent_at := now();

    update public.waitlist w set
      last_name    = coalesce(w.last_name, new.last_name),
      interets     = new.interets,
      quartier     = coalesce(new.quartier, w.quartier),
      b2b          = new.b2b or w.b2b,
      role         = coalesce(new.role, w.role),
      organisation = coalesce(new.organisation, w.organisation),
      consent      = true,
      consent_at   = new.consent_at,
      source       = new.source,
      notes        = case
                       when w.source is distinct from new.source
                       then concat_ws(' · ', w.notes, 'source_initiale=' || coalesce(w.source, '-'))
                       else w.notes
                     end
    where lower(w.email) = lower(new.email);

    if found then
      return null; -- fiche mise à jour : pas de deuxième ligne
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists waitlist_demoday on public.waitlist;
create trigger waitlist_demoday
  before insert on public.waitlist
  for each row execute function private.waitlist_demoday();

commit;
