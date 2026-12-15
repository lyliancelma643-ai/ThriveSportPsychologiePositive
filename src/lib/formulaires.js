// Formulaires du site → table Supabase `public.waitlist`.
//
// Colonnes écrites (voir docs/REFONTE-2026-11.md, section Formulaires) :
//   first_name, email, phone ('' permis), source, pack (NULL ou valeur de la
//   contrainte CHECK), call_preference (NULL ou valeur permise), notes,
//   consent = true.
// JAMAIS de child_*, age_group : aucune donnée sur l'enfant (Loi 25).

import { supabase } from './supabase';
import { normalizeSource } from './waitlist';
import { lireAttribution } from './attribution';
import { PROGRAMMES } from '../data/offre';
import { FORMULAIRES } from '../content/textes';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const MOMENTS_PERMIS = ['matin', 'midi', 'apres-midi', 'soir', 'fin-de-semaine', 'peu-importe'];
const MESSAGE_MAX = 500;

const texte = (v) => (v ?? '').toString().trim();
// Une seule ligne lisible : on aplatit les retours à la ligne et on retire le séparateur « · ».
const uneLigne = (v) => texte(v).replace(/\s*[\r\n]+\s*/g, ' ').replace(/\s·\s/g, ' - ');

/**
 * Valide les champs d'une demande. Renvoie un objet d'erreurs { champ: message }
 * (vide si tout est valide). Les messages viennent de FORMULAIRES.erreurs.
 *
 * @param {object} champs  { prenom, email, telephone, organisation, consentement, ... }
 * @param {object} options { telephoneRequis = true, organisationRequise = false,
 *                           consentementRequis = false }
 */
export function validerDemande(champs = {}, options = {}) {
    const { telephoneRequis = true, organisationRequise = false, consentementRequis = false } = options;
    const E = FORMULAIRES.erreurs;
    const erreurs = {};

    if (texte(champs.prenom).length < 2) erreurs.prenom = E.prenom;
    if (!EMAIL_RE.test(texte(champs.email))) erreurs.email = E.email;

    // On compte les chiffres : « (514) 000-0000 » et « +1 514 000 0000 » passent.
    const chiffres = texte(champs.telephone).replace(/\D/g, '').length;
    if (telephoneRequis ? chiffres < 8 : texte(champs.telephone) && chiffres < 8) {
        erreurs.telephone = E.telephone;
    }
    if (organisationRequise && texte(champs.organisation).length < 2) {
        erreurs.organisation = E.organisation;
    }
    if (consentementRequis && !champs.consentement) erreurs.consentement = E.consentement;

    return erreurs;
}

// notes : type=… · intérêt=… · code=… · utm=source/medium/campaign · organisation=… · message=…
function construireNotes({ type, interet, organisation, message }, attribution) {
    const parties = [];
    const ajouter = (cle, valeur) => {
        const v = uneLigne(valeur);
        if (v) parties.push(`${cle}=${v}`);
    };
    ajouter('type', type);
    ajouter('intérêt', interet);
    ajouter('code', attribution.code);
    const utm = [attribution.utm_source, attribution.utm_medium, attribution.utm_campaign];
    if (utm.some(Boolean)) parties.push(`utm=${utm.map((u) => uneLigne(u) || '-').join('/')}`);
    ajouter('organisation', organisation);
    ajouter('message', uneLigne(message).slice(0, MESSAGE_MAX));
    return parties.join(' · ');
}

/**
 * Dépose une demande dans public.waitlist.
 * Renvoie { ok: true } (y compris si le courriel y était déjà) ou { ok: false, error }.
 *
 * @param {object} demande
 *   type          'appel' | 'maison-beta' | 'partenaire'
 *   prenom, email requis
 *   telephone     chaîne ('' permis, p. ex. bêta Maison)
 *   interet       'groupe' | 'individuel' | 'complet' | 'maison' | 'ne-sais-pas' (facultatif)
 *   moment        'matin' | 'midi' | 'apres-midi' | 'soir' | 'fin-de-semaine' | 'peu-importe' (facultatif)
 *   organisation, message  facultatifs (message tronqué à 500 caractères)
 */
export async function envoyerDemande({
    type,
    prenom,
    email,
    telephone,
    interet,
    moment,
    organisation,
    message,
} = {}) {
    const attribution = lireAttribution();

    const ligne = {
        first_name: texte(prenom),
        email: texte(email).toLowerCase(),
        phone: texte(telephone),
        source: normalizeSource(attribution.source || attribution.utm_source),
        pack: PROGRAMMES[interet]?.waitlistPack ?? null,
        call_preference: MOMENTS_PERMIS.includes(moment) ? moment : null,
        notes: construireNotes({ type, interet, organisation, message }, attribution),
        consent: true,
    };

    const { error } = await supabase.from('waitlist').insert(ligne);

    // 23505 = index unique sur lower(email) : déjà inscrit. On affiche la
    // confirmation normale, comme src/lib/waitlist.js.
    if (error && error.code !== '23505') {
        return { ok: false, error };
    }
    return { ok: true };
}

// ── Cohorte fondatrice (type « cohorte ») ────────────────────────────────────
// Quatre éléments seulement : prénom, courriel, téléphone, consentement.
// Aucune donnée sur l'enfant, aucun message libre, aucune plage (Loi 25 / LCAP).
// Version du texte de la case : à changer (v2…) si le libellé change.
export const CONSENTEMENT_COHORTE_VERSION = 'recontact-v1';

/** « 514 555-1234 », « (514) 555-1234 », « +1 514 555 1234 » → « 514-555-1234 » (ou null si invalide). */
export function normaliserTelephone(brut) {
    let chiffres = texte(brut).replace(/\D/g, '');
    if (chiffres.length === 11 && chiffres.startsWith('1')) chiffres = chiffres.slice(1);
    if (chiffres.length !== 10) return null;
    return `${chiffres.slice(0, 3)}-${chiffres.slice(3, 6)}-${chiffres.slice(6)}`;
}

/** Valide un champ du formulaire cohorte. Renvoie le message d'erreur, ou '' si valide. */
export function validerChampCohorte(nom, valeurs = {}, type = 'cohorte') {
    const E = FORMULAIRES[type].erreurs;
    if (nom === 'prenom') {
        const n = texte(valeurs.prenom).length;
        return n < 2 || n > 50 ? E.prenom : '';
    }
    if (nom === 'email') return EMAIL_RE.test(texte(valeurs.email)) ? '' : E.email;
    if (nom === 'telephone') return normaliserTelephone(valeurs.telephone) ? '' : E.telephone;
    if (nom === 'consentement') return valeurs.consentement === true ? '' : E.consentement;
    return '';
}

export function validerCohorte(valeurs = {}, type = 'cohorte') {
    const erreurs = {};
    ['prenom', 'email', 'telephone', 'consentement'].forEach((nom) => {
        const e = validerChampCohorte(nom, valeurs, type);
        if (e) erreurs[nom] = e;
    });
    return erreurs;
}

/**
 * Dépose une demande de la cohorte fondatrice dans public.waitlist.
 * pack et call_preference restent NULL ; jamais de child_* ni age_group.
 * notes : « type=cohorte-fondatrice; consentement=recontact-v1; code=…; utm=… ».
 */
export async function envoyerCohorte({ prenom, email, telephone, consentement } = {}) {
    // Sans consentement coché, rien n'est envoyé (la politique RLS l'exige aussi).
    if (consentement !== true) return { ok: false, error: new Error('consentement') };
    const tel = normaliserTelephone(telephone);
    if (!tel) return { ok: false, error: new Error('telephone') };

    const attribution = lireAttribution();
    const notes = [`type=cohorte-fondatrice`, `consentement=${CONSENTEMENT_COHORTE_VERSION}`];
    if (uneLigne(attribution.code)) notes.push(`code=${uneLigne(attribution.code)}`);
    const utm = [attribution.utm_source, attribution.utm_medium, attribution.utm_campaign];
    if (utm.some(Boolean)) notes.push(`utm=${utm.map((u) => uneLigne(u) || '-').join('/')}`);

    const { error } = await supabase.from('waitlist').insert({
        first_name: texte(prenom),
        email: texte(email).toLowerCase(),
        phone: tel,
        source: normalizeSource(attribution.source || attribution.utm_source),
        pack: null,
        call_preference: null,
        notes: notes.join('; '),
        consent: true,
    });

    // 23505 = courriel déjà inscrit : on affiche la confirmation normale.
    if (error && error.code !== '23505') return { ok: false, error };
    return { ok: true };
}

// ── Atelier parents du 28 décembre (type « atelier ») ────────────────────────
// Mêmes éléments que la cohorte, plus « comment avez-vous entendu parler » (liste fermée).
export const CONSENTEMENT_ATELIER_VERSION = 'recontact-atelier-v1';

/** notes : « type=atelier; consentement=…; connu=…; code=…; utm=source/medium/campaign ». */
export async function envoyerAtelier({ prenom, email, telephone, consentement, connu } = {}) {
    if (consentement !== true) return { ok: false, error: new Error('consentement') };
    const tel = normaliserTelephone(telephone);
    if (!tel) return { ok: false, error: new Error('telephone') };

    const attribution = lireAttribution();
    const notes = [`type=atelier`, `consentement=${CONSENTEMENT_ATELIER_VERSION}`];
    if (FORMULAIRES.atelier.connu.options.some((o) => o.value === connu)) notes.push(`connu=${connu}`);
    if (uneLigne(attribution.code)) notes.push(`code=${uneLigne(attribution.code)}`);
    const utm = [attribution.utm_source, attribution.utm_medium, attribution.utm_campaign];
    if (utm.some(Boolean)) notes.push(`utm=${utm.map((u) => uneLigne(u) || '-').join('/')}`);

    const { error } = await supabase.from('waitlist').insert({
        first_name: texte(prenom),
        email: texte(email).toLowerCase(),
        phone: tel,
        source: normalizeSource(attribution.source || attribution.utm_source),
        pack: null,
        call_preference: null,
        notes: notes.join('; '),
        consent: true,
    });

    // 23505 = courriel déjà inscrit : on affiche la confirmation normale.
    if (error && error.code !== '23505') return { ok: false, error };
    return { ok: true };
}
