// Page du Démoday de l'Université de Montréal (4 décembre 2026), ouverte par le
// code QR du pitch. Hors du gabarit du site (ni menu ni pied de page), noindex.
// Écrit dans public.waitlist : voir docs/sql/20261203_waitlist_demoday.sql.
// AUCUNE donnée sur l'enfant (Loi 25).

import React, { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import logo from '../assets/logo.png';
import { supabase } from '../lib/supabase';

const OFFRE_DEMODAY = 'vos premiers mois gratuits';

const SOURCE = 'demoday-2026-12-04';
const COURRIEL = 'lylian@thrivesportpositive.com';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const DELAI_MAX_MS = 12000;

const INTERETS = [
    { valeur: 'app', label: 'L’app THRIVE (10 minutes par soir, à la maison)' },
    { valeur: 'groupe', label: 'Le petit groupe (ateliers sportifs, 4 enfants au maximum)' },
    { valeur: 'individuel', label: 'L’individuel (13 séances seul avec un coach)' },
    { valeur: 'complet', label: 'Le complet (individuel, puis groupe)' },
];

const QUARTIERS = [
    'Plateau-Mont-Royal',
    'Mile End',
    'Outremont',
    'Westmount',
    'Ailleurs à Montréal',
    'Hors de Montréal',
];

const VIDE = {
    prenom: '',
    nom: '',
    courriel: '',
    interets: [],
    quartier: '',
    b2b: false,
    role: '',
    organisation: '',
    consentement: false,
    piege: '',
};

const valider = (f) => {
    const e = {};
    if (!f.prenom.trim()) e.prenom = 'Veuillez entrer votre prénom.';
    if (!EMAIL_RE.test(f.courriel.trim())) e.courriel = 'Veuillez entrer un courriel valide, par exemple nom@domaine.ca.';
    if (!f.interets.length) e.interets = 'Choisissez au moins une option.';
    if (f.b2b && !f.role.trim()) e.role = 'Veuillez indiquer votre rôle.';
    if (!f.consentement) e.consentement = 'Votre consentement est nécessaire pour vous inscrire.';
    return e;
};

const FOCUS = 'focus:outline-none focus-visible:ring-4 focus-visible:ring-[#004E7A]/50';

const Erreur = ({ id, children }) =>
    children ? (
        <p id={id} role="alert" className="mt-2 text-base font-semibold text-[#A4161A]">
            {children}
        </p>
    ) : null;

const Champ = ({ id, label, erreur, ...props }) => (
    <div>
        <label htmlFor={id} className="block mb-1.5 font-semibold">
            {label}
        </label>
        <input
            id={id}
            name={id}
            aria-invalid={erreur ? true : undefined}
            aria-describedby={erreur ? `${id}-erreur` : undefined}
            className={`w-full h-14 rounded-xl border-2 bg-white px-4 text-lg text-[#0F2B3D] placeholder:text-gray-500 ${FOCUS} ${
                erreur ? 'border-[#A4161A]' : 'border-[#A7C4BC]'
            }`}
            {...props}
        />
        <Erreur id={`${id}-erreur`}>{erreur}</Erreur>
    </div>
);

// Pastille : vraie case à cocher ou vrai bouton radio, visuellement masqué.
const Pastille = ({ type, name, value, checked, onChange, children }) => (
    <label className="block cursor-pointer">
        <input type={type} name={name} value={value} checked={checked} onChange={onChange} className="peer sr-only" />
        <span
            className={`flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 font-semibold leading-snug peer-focus-visible:ring-4 peer-focus-visible:ring-[#004E7A]/50 ${
                checked ? 'border-[#0F2B3D] bg-[#F9EB50] text-[#0F2B3D]' : 'border-[#A7C4BC] bg-white text-[#0F2B3D]'
            }`}
        >
            {children}
            {checked && <Check size={22} className="shrink-0" aria-hidden="true" />}
        </span>
    </label>
);

const Case = ({ id, checked, onChange, erreur, children }) => (
    <div>
        <label className="flex min-h-[48px] cursor-pointer items-start gap-3 py-1">
            <input
                id={id}
                type="checkbox"
                checked={checked}
                onChange={onChange}
                aria-invalid={erreur ? true : undefined}
                aria-describedby={erreur ? `${id}-erreur` : undefined}
                className={`mt-0.5 h-7 w-7 shrink-0 accent-[#004E7A] ${FOCUS}`}
            />
            <span className="leading-snug">{children}</span>
        </label>
        <Erreur id={`${id}-erreur`}>{erreur}</Erreur>
    </div>
);

async function enregistrer(f) {
    const controleur = new AbortController();
    const minuteur = setTimeout(() => controleur.abort(), DELAI_MAX_MS);
    try {
        const { error } = await supabase
            .from('waitlist')
            .insert({
                first_name: f.prenom.trim(),
                last_name: f.nom.trim() || null,
                email: f.courriel.trim().toLowerCase(),
                phone: '', // colonne NOT NULL ; aucun téléphone demandé ici
                interets: f.interets,
                quartier: f.quartier || null,
                b2b: f.b2b,
                role: f.b2b ? f.role.trim() : null,
                organisation: f.b2b ? f.organisation.trim() || null : null,
                consent: true,
                consent_at: new Date().toISOString(),
                source: SOURCE,
            })
            .abortSignal(controleur.signal);
        // 23505 : courriel déjà inscrit (index unique). Pas une erreur pour la personne.
        return !error || error.code === '23505';
    } catch {
        return false;
    } finally {
        clearTimeout(minuteur);
    }
}

const Demoday = () => {
    const [f, setF] = useState(VIDE);
    const [erreurs, setErreurs] = useState({});
    const [etat, setEtat] = useState('saisie'); // saisie | envoi | echec | merci
    const formulaire = useRef(null);
    const titreMerci = useRef(null);

    useEffect(() => {
        if (etat === 'merci') {
            window.scrollTo(0, 0);
            titreMerci.current?.focus();
        }
    }, [etat]);

    const changer = (cle, valeur) => {
        setF((avant) => ({ ...avant, [cle]: valeur }));
        setErreurs((avant) => ({ ...avant, [cle]: undefined }));
    };
    const saisie = (cle) => ({ value: f[cle], onChange: (e) => changer(cle, e.target.value), erreur: erreurs[cle] });
    const basculerInteret = (v) =>
        changer('interets', f.interets.includes(v) ? f.interets.filter((x) => x !== v) : [...f.interets, v]);

    const envoyer = async (evenement) => {
        evenement.preventDefault();
        if (etat === 'envoi') return;
        const e = valider(f);
        setErreurs(e);
        if (Object.keys(e).length) {
            // Amène la personne à la première erreur.
            requestAnimationFrame(() => {
                const cible = formulaire.current?.querySelector('[aria-invalid="true"]');
                const champ = cible?.matches('input') ? cible : cible?.querySelector('input');
                champ?.focus({ preventScroll: true });
                champ?.closest('div, fieldset')?.scrollIntoView({ block: 'center' });
            });
            return;
        }
        // Pot de miel : on fait semblant d'accepter, rien n'est enregistré.
        if (f.piege) {
            setEtat('merci');
            return;
        }
        setEtat('envoi');
        setEtat((await enregistrer(f)) ? 'merci' : 'echec');
    };

    return (
        <div className="min-h-screen bg-[#F7F5F2] font-sans text-[#0F2B3D]">
            <Helmet>
                <title>THRIVE · Démoday</title>
                <meta name="robots" content="noindex" />
            </Helmet>

            <main className="mx-auto w-full max-w-md px-5 pb-12 pt-6">
                <img src={logo} alt="THRIVE Sport Positive" className="mx-auto h-20 w-auto" />

                {etat === 'merci' ? (
                    <div className="mt-10 text-center">
                        <h1 ref={titreMerci} tabIndex={-1} className="font-serif text-4xl text-[#004E7A] focus:outline-none">
                            C’est noté, {f.prenom.trim()}. On vous écrit très bientôt.
                        </h1>
                        {f.b2b && (
                            <p className="mt-6 rounded-2xl bg-[#A7C4BC] p-5 text-xl font-semibold">
                                Passez me voir au kiosque THRIVE, j’aimerais vous parler.
                            </p>
                        )}
                        <Link
                            to="/"
                            className={`mt-10 flex h-16 w-full items-center justify-center rounded-full bg-[#F9EB50] text-xl font-bold text-[#0F2B3D] shadow-md ${FOCUS}`}
                        >
                            Découvrir le site
                        </Link>
                    </div>
                ) : (
                    <>
                        <header className="mt-5 text-center">
                            <h1 className="font-serif text-5xl leading-tight text-[#004E7A]">Ce soir, ensemble.</h1>
                            <p className="mt-3 text-lg leading-snug">
                                Merci d’être passé au Démoday. Laissez-nous vos coordonnées : on vous écrit dès que l’app
                                sort, avec {OFFRE_DEMODAY}.
                            </p>
                        </header>

                        <form ref={formulaire} onSubmit={envoyer} noValidate className="mt-8 space-y-6">
                            <Champ id="prenom" label="Prénom" autoComplete="given-name" required {...saisie('prenom')} />
                            <Champ id="nom" label="Nom (facultatif)" autoComplete="family-name" {...saisie('nom')} />
                            <Champ
                                id="courriel"
                                label="Courriel"
                                type="email"
                                inputMode="email"
                                autoComplete="email"
                                autoCapitalize="none"
                                required
                                {...saisie('courriel')}
                            />

                            <fieldset aria-invalid={erreurs.interets ? true : undefined} aria-describedby={erreurs.interets ? 'interets-erreur' : undefined}>
                                <legend className="mb-2 font-semibold">Qu’est-ce qui vous intéresse ?</legend>
                                <div className="space-y-2.5">
                                    {INTERETS.map((i) => (
                                        <Pastille
                                            key={i.valeur}
                                            type="checkbox"
                                            name="interets"
                                            value={i.valeur}
                                            checked={f.interets.includes(i.valeur)}
                                            onChange={() => basculerInteret(i.valeur)}
                                        >
                                            {i.label}
                                        </Pastille>
                                    ))}
                                </div>
                                <Erreur id="interets-erreur">{erreurs.interets}</Erreur>
                            </fieldset>

                            <fieldset>
                                <legend className="mb-2 font-semibold">Où êtes-vous ?</legend>
                                <div className="flex flex-wrap gap-2.5">
                                    {QUARTIERS.map((q) => (
                                        <Pastille
                                            key={q}
                                            type="radio"
                                            name="quartier"
                                            value={q}
                                            checked={f.quartier === q}
                                            onChange={() => changer('quartier', q)}
                                        >
                                            {q}
                                        </Pastille>
                                    ))}
                                </div>
                            </fieldset>

                            <Case id="b2b" checked={f.b2b} onChange={(e) => changer('b2b', e.target.checked)}>
                                Je représente une école, un club ou un employeur
                            </Case>

                            {f.b2b && (
                                <div className="space-y-6 border-l-4 border-[#A7C4BC] pl-4">
                                    <Champ
                                        id="role"
                                        label="Votre rôle"
                                        placeholder="Direction RH, Direction d’école, Entraîneur-chef"
                                        autoComplete="organization-title"
                                        required
                                        {...saisie('role')}
                                    />
                                    <Champ id="organisation" label="Organisation (facultatif)" autoComplete="organization" {...saisie('organisation')} />
                                </div>
                            )}

                            <div>
                                <Case
                                    id="consentement"
                                    checked={f.consentement}
                                    onChange={(e) => changer('consentement', e.target.checked)}
                                    erreur={erreurs.consentement}
                                >
                                    J’accepte que THRIVE Sport Positive conserve ces renseignements pour me recontacter au
                                    sujet de ses services. Je peux demander leur suppression en tout temps à{' '}
                                    <span className="break-all">{COURRIEL}</span>.
                                </Case>
                                {/* Nouvel onglet : la saisie n'est pas perdue. */}
                                <a
                                    href="/confidentialite"
                                    target="_blank"
                                    rel="noopener"
                                    className={`ml-10 inline-block rounded py-2 text-[#004E7A] underline underline-offset-4 ${FOCUS}`}
                                >
                                    Politique de confidentialité
                                </a>
                            </div>

                            {/* Pot de miel anti-robot : invisible et hors du parcours clavier. */}
                            <div className="absolute -left-[9999px]" aria-hidden="true">
                                <label htmlFor="hp_champ">Ne pas remplir</label>
                                <input
                                    id="hp_champ"
                                    name="hp_champ"
                                    tabIndex={-1}
                                    autoComplete="off"
                                    value={f.piege}
                                    onChange={(e) => changer('piege', e.target.value)}
                                />
                            </div>

                            {etat === 'echec' && (
                                <p role="alert" className="rounded-xl border-2 border-[#A4161A] bg-white p-4 font-semibold text-[#A4161A]">
                                    Oups, ça n’a pas marché. Réessayez, ou écrivez-moi à{' '}
                                    <a href={`mailto:${COURRIEL}`} className="break-all underline">
                                        {COURRIEL}
                                    </a>
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={etat === 'envoi'}
                                className={`h-16 w-full rounded-full bg-[#F9EB50] text-xl font-bold text-[#0F2B3D] shadow-md disabled:opacity-60 ${FOCUS}`}
                            >
                                {etat === 'envoi' ? 'Envoi…' : 'Je m’inscris'}
                            </button>
                        </form>
                    </>
                )}
            </main>
        </div>
    );
};

export default Demoday;
