-- PROPOSITION, NON APPLIQUÉE. Atelier parents et cohorte fondatrice → public.waitlist
--
-- Problème : l'index unique sur lower(email) rejette un courriel déjà inscrit
-- (23505). Le site affiche la confirmation, mais rien n'est enregistré. Un parent
-- inscrit à l'atelier qui remplit ensuite le formulaire de la cohorte est perdu.
--
-- Correction : on ajoute la nouvelle demande aux notes de la fiche existante.
-- Rien d'autre n'est modifié (prénom, téléphone, statut, suivi, source). La
-- politique `waitlist_public_insert` reste inchangée ; le public ne lit rien.

begin;

create or replace function private.waitlist_atelier_cohorte()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.consent
     and new.status = 'nouveau'
     and (new.notes like 'type=atelier;%' or new.notes like 'type=cohorte-fondatrice;%') then

    update public.waitlist w set
      notes = left(
                concat_ws(' · ', w.notes,
                  'ajout ' || to_char(now() at time zone 'America/Toronto', 'YYYY-MM-DD HH24:MI')
                  || ': ' || new.notes || '; tel=' || new.phone),
                4000)
    where lower(w.email) = lower(new.email);

    if found then
      return null; -- fiche complétée : pas de deuxième ligne
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists waitlist_atelier_cohorte on public.waitlist;
create trigger waitlist_atelier_cohorte
  before insert on public.waitlist
  for each row execute function private.waitlist_atelier_cohorte();

commit;
