-- Courriel à chaque inscription, peu importe le formulaire du site
-- (appel, bêta Maison, partenaire, Démoday…) : tous écrivent dans public.waitlist.
-- Remplace private.waitlist_demoday_courriel() ; le déclencheur existant
-- `waitlist_demoday_courriel` (insert + update of consent_at) est conservé tel quel.
-- Prérequis : secret Vault `resend_api_key` (déjà en place).
-- Un échec d'envoi ne bloque jamais l'inscription.

begin;

create or replace function private.waitlist_demoday_courriel()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  cle      text;
  nom      text := concat_ws(' ', new.first_name, new.last_name);
  demoday  boolean := new.source = 'demoday-2026-12-04';
  etiquette text;
begin
  select trim(decrypted_secret) into cle
  from vault.decrypted_secrets where name = 'resend_api_key';

  if cle is null then
    raise warning 'Courriel inscription non envoyé : secret resend_api_key introuvable';
    return new;
  end if;

  etiquette := case when demoday then 'Démoday' else 'Site' end;

  perform net.http_post(
    url     := 'https://api.resend.com/emails',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || cle,
      'Content-Type',  'application/json'
    ),
    body    := jsonb_build_object(
      'from',     'THRIVE Inscriptions <demoday@thrivesportpositive.com>',
      'to',       jsonb_build_array('lylian@thrivesportpositive.com'),
      'reply_to', new.email,
      'subject',  etiquette || ' : ' || nom
                  || case when new.b2b then ' (école, club ou employeur)' else '' end,
      'text',     concat_ws(E'\n',
        'Formulaire : '   || coalesce(new.source, '-'),
        'Prénom : '       || new.first_name,
        'Nom : '          || coalesce(new.last_name, '-'),
        'Courriel : '     || new.email,
        'Téléphone : '    || coalesce(nullif(new.phone, ''), '-'),
        'Forfait : '      || coalesce(new.pack, '-'),
        'Moment d''appel : ' || coalesce(new.call_preference, '-'),
        'Intérêts : '     || coalesce(array_to_string(new.interets, ', '), '-'),
        'Quartier : '     || coalesce(new.quartier, '-'),
        'B2B : '          || case when new.b2b then 'oui' else 'non' end,
        'Rôle : '         || coalesce(new.role, '-'),
        'Organisation : ' || coalesce(new.organisation, '-'),
        'Notes : '        || coalesce(nullif(new.notes, ''), '-'),
        'Consentement : ' || case when new.consent then 'oui' else 'non' end,
        'Heure (Montréal) : ' || to_char(coalesce(new.consent_at, new.created_at, now()) at time zone 'America/Toronto', 'YYYY-MM-DD HH24:MI')
      )
    )
  );
  return new;
exception when others then
  raise warning 'Courriel inscription non envoyé : %', sqlerrm;
  return new;
end;
$$;

commit;
