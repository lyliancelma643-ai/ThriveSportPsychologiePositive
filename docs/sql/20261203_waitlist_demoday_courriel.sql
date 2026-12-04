-- Courriel à chaque inscription du Démoday (page /demoday), envoyé par Resend.
-- Prérequis : secret Vault `resend_api_key` (clé « Sending access »).
-- Un échec d'envoi ne bloque jamais l'inscription.

begin;

create extension if not exists pg_net;

do $$
begin
  if not exists (select 1 from vault.secrets where name = 'resend_api_key') then
    raise exception 'Secret Vault « resend_api_key » introuvable';
  end if;
end;
$$;

create or replace function private.waitlist_demoday_courriel()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  cle  text;
  nom  text := concat_ws(' ', new.first_name, new.last_name);
begin
  if new.source is distinct from 'demoday-2026-12-04' then
    return new;
  end if;

  select trim(decrypted_secret) into cle
  from vault.decrypted_secrets where name = 'resend_api_key';

  perform net.http_post(
    url     := 'https://api.resend.com/emails',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || cle,
      'Content-Type',  'application/json'
    ),
    body    := jsonb_build_object(
      'from',     'THRIVE Démoday <demoday@thrivesportpositive.com>',
      'to',       jsonb_build_array('lylian@thrivesportpositive.com'),
      'reply_to', new.email,
      'subject',  'Démoday : ' || nom || case when new.b2b then ' (école, club ou employeur)' else '' end,
      'text',     concat_ws(E'\n',
        'Prénom : '       || new.first_name,
        'Nom : '          || coalesce(new.last_name, '-'),
        'Courriel : '     || new.email,
        'Intérêts : '     || coalesce(array_to_string(new.interets, ', '), '-'),
        'Quartier : '     || coalesce(new.quartier, '-'),
        'B2B : '          || case when new.b2b then 'oui' else 'non' end,
        'Rôle : '         || coalesce(new.role, '-'),
        'Organisation : ' || coalesce(new.organisation, '-'),
        'Consentement : ' || case when new.consent then 'oui' else 'non' end,
        'Heure (Montréal) : ' || to_char(coalesce(new.consent_at, now()) at time zone 'America/Toronto', 'YYYY-MM-DD HH24:MI')
      )
    )
  );
  return new;
exception when others then
  raise warning 'Courriel Démoday non envoyé : %', sqlerrm;
  return new;
end;
$$;

-- Nouvelle inscription, ou fiche existante complétée au Démoday (doublon).
drop trigger if exists waitlist_demoday_courriel on public.waitlist;
create trigger waitlist_demoday_courriel
  after insert or update of consent_at on public.waitlist
  for each row execute function private.waitlist_demoday_courriel();

commit;
