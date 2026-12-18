-- Doublons de courriel pour TOUS les formulaires du site (pas seulement le Démoday).
-- Avant : un courriel déjà inscrit qui remplissait un autre formulaire était refusé
-- par l'index unique (23505) : demande perdue, aucun courriel d'alerte.
-- Maintenant : la fiche existante est conservée (source, forfait, suivi inchangés),
-- la nouvelle demande est ajoutée aux notes, et `consent_at` est mis à jour, ce qui
-- déclenche le courriel d'alerte (trigger waitlist_demoday_courriel).
-- Le branchement Démoday (source 'demoday-2026-12-04') est inchangé.
-- Le public ne lit toujours rien et ne sait pas si le courriel existait.

begin;

create or replace function private.waitlist_demoday()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.consent then
    new.consent_at := now();

    if new.source = 'demoday-2026-12-04' then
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
    else
      update public.waitlist w set
        phone           = case when coalesce(w.phone, '') = '' then new.phone else w.phone end,
        call_preference = coalesce(new.call_preference, w.call_preference),
        consent_at      = new.consent_at,
        notes           = concat_ws(' · ', w.notes,
                            'nouvelle_demande=' || to_char(now() at time zone 'America/Toronto', 'YYYY-MM-DD HH24:MI'),
                            'source=' || coalesce(new.source, '-'),
                            'pack=' || coalesce(new.pack, '-'),
                            nullif(new.notes, ''))
      where lower(w.email) = lower(new.email);
    end if;

    if found then
      return null; -- fiche mise à jour : pas de deuxième ligne
    end if;
  end if;
  return new;
end;
$$;

commit;
