// /ma-place#t=<jeton> : le parent confirme sa place du Groupe pour 0 $, la rend, ou règle
// un versement refusé. Page privée, reçue par courriel. Rien sur l'enfant.
import React, { useCallback, useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import SEO from '../components/seo/SEO';
import Bouton from '../components/shared/Bouton';
import { jetonDeLAncre, placeParcours } from '../lib/parcours';

const MTL = { timeZone: 'America/Toronto' };
const jour = (iso) => new Intl.DateTimeFormat('fr-CA', { ...MTL, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso)).replace(/\b1 /, '1er ');
const heure = (iso) => {
    const [h, m] = new Intl.DateTimeFormat('fr-CA', { ...MTL, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso)).replace(/\s/g, '').split(/[h:]/);
    return `${Number(h)} h${m && m !== '00' ? ` ${m}` : ''}`;
};
const argent = (cents) => `${(cents / 100).toLocaleString('fr-CA', { minimumFractionDigits: cents % 100 ? 2 : 0 })} $`;

const OBTENU = [
    '13 séances d’une heure, le samedi matin, sur le Plateau-Mont-Royal',
    '4 enfants par groupe, 2 adultes à chaque séance',
    'L’app THRIVE Maison pour les autres jours',
    'Remboursé si vous arrêtez après la 2e séance',
];
const ERREURS = {
    accord: 'Cochez la case pour continuer.',
    horaire_plein: 'Ce groupe vient de se remplir. Choisissez l’autre horaire, votre place est toujours gardée.',
    attente: 'La dernière place vient d’être prise. Vous êtes maintenant sur la liste d’attente : je vous écris dès qu’une place se libère.',
    ferme: 'Les inscriptions de cette cohorte sont fermées. Écrivez-moi et je vous parle de la suivante.',
    deja_commence: 'Le programme a déjà commencé. Pour arrêter, appelez-moi au (263) 362-2030.',
};
const PANNE = 'Ça n’a pas fonctionné. Réessayez dans une minute, ou écrivez à info@thrivesportpositive.com.';

const H1 = 'text-3xl sm:text-4xl font-serif font-bold text-[#1B263B] leading-tight';
const CARTE = 'mt-6 bg-white rounded-[2rem] p-6 border border-gray-100 shadow-sm';

// TPS 5 % et TVQ 9,975 %, arrondies comme à la base (versement_ouvrir).
const avecTaxes = (cents) => cents + Math.round(cents * 0.05) + Math.round(cents * 0.09975);

const Echeancier = ({ p }) => {
    const part = avecTaxes(30000 - p.rabais_cents / 2);
    return (
        <dl className={`${CARTE} divide-y divide-gray-100`}>
            {[['Aujourd’hui', '0 $'], [`${jour(p.seance1)}, au début de la 1re séance`, argent(part)], ['À la 7e séance', argent(part)], ['Total, taxes comprises', argent(part * 2)]].map(([k, v], i) => (
                <div key={k} className={`flex items-baseline justify-between gap-4 py-3 ${i === 3 ? 'font-bold text-[#1B263B]' : 'text-gray-700'}`}>
                    <dt>{k.replace(/^./, (x) => x.toUpperCase())}</dt>
                    <dd className={`whitespace-nowrap ${i === 0 ? 'text-2xl font-serif font-bold text-[#1B263B]' : ''}`}>{v}</dd>
                </div>
            ))}
        </dl>
    );
};

const MaPlace = () => {
    const [p, setP] = useState(null);
    const [etat, setEtat] = useState('chargement');
    const [horaire, setHoraire] = useState('');
    const [accord, setAccord] = useState(false);
    const [erreur, setErreur] = useState('');
    const [rendre, setRendre] = useState(false);

    const recevoir = useCallback((r) => {
        if (r.erreur) { setEtat(r.erreur === 'introuvable' || r.erreur === 'pas_encore' ? r.erreur : 'panne'); return; }
        setP(r);
        if (r.suite && ERREURS[r.suite]) setErreur(ERREURS[r.suite]);
        const libres = Object.entries(r.libres).filter(([, n]) => n > 0).map(([h]) => h);
        setHoraire((h) => (libres.includes(h) ? h : libres.includes(r.horaire) ? r.horaire : libres.length === 1 ? libres[0] : ''));
        setEtat('pret');
    }, []);
    const lire = useCallback(() => placeParcours({ action: 'lire', jeton: jetonDeLAncre() }).then(recevoir), [recevoir]);
    useEffect(() => { lire(); }, [lire]);

    const agir = async (action, corps = {}) => {
        setErreur('');
        setEtat('envoi');
        const r = await placeParcours({ action, jeton: jetonDeLAncre(), ...corps });
        if (r.url) { window.location.assign(r.url); return; }
        if (r.erreur) {
            await lire();
            setErreur(ERREURS[r.erreur] || PANNE);
            return;
        }
        setRendre(false);
        recevoir(r);
    };
    const confirmer = (e) => {
        e.preventDefault();
        if (!horaire) { setErreur('Choisissez un horaire.'); return; }
        if (!accord) { setErreur(ERREURS.accord); return; }
        agir('confirmer', { horaire, accord });
    };

    const occupe = etat === 'envoi';
    const aRegler = p?.versements.find((v) => v.statut === 'echec');
    const paye = p?.versements.some((v) => v.statut === 'paye');
    const peutConfirmer = p && !aRegler && p.statut !== 'confirmee' && p.ouverte && p.offre === 'groupe'
        && (p.statut === 'gardee' || (['liberee', 'aucune'].includes(p.statut) && p.restantes > 0));
    const Appel = ({ children }) => <a href={p.lien_cal} className="font-semibold text-[#1B263B] underline underline-offset-4">{children}</a>;

    return (
        <div className="bg-[#f8f9fa]">
            <SEO title="Ma place | THRIVE" description="Page privée." noindex />
            <div className="max-w-xl mx-auto px-4 py-10 sm:py-14">
                <div aria-live="polite">
                    {etat === 'chargement' && <p className="text-lg text-gray-700">Un instant…</p>}
                    {etat === 'introuvable' && <><h1 className={H1}>Ce lien n’est plus valide.</h1><p className="mt-4 text-lg text-gray-700">Écrivez à info@thrivesportpositive.com et je vous en envoie un nouveau.</p></>}
                    {etat === 'pas_encore' && <><h1 className={H1}>Cette page ouvre bientôt.</h1><p className="mt-4 text-lg text-gray-700">Je vous écris dès que vous pouvez confirmer votre place.</p></>}
                    {etat === 'panne' && <p role="alert" className="text-lg text-red-700">{PANNE}</p>}
                </div>

                {p && ['pret', 'envoi'].includes(etat) && (
                    <>
                        {erreur && <p role="alert" className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-red-800">{erreur}</p>}

                        {aRegler && (
                            <>
                                <h1 className={H1}>Il reste un versement à régler.</h1>
                                <p className="mt-4 text-lg text-gray-700">La banque n’a pas accepté le versement de {argent(aRegler.montant_cents)}. Votre place n’est pas en jeu. Vous pouvez utiliser la même carte ou une autre.</p>
                                <Bouton taille="lg" className="mt-6 w-full" disabled={occupe} onClick={() => agir('regler')}>{occupe ? 'Un instant…' : `Régler ${argent(aRegler.montant_cents)}`}</Bouton>
                            </>
                        )}

                        {!aRegler && p.statut === 'confirmee' && (
                            <>
                                <h1 className={H1}>C’est confirmé, {p.prenom}. Votre place est à vous.</h1>
                                <ul className={`${CARTE} space-y-3 text-lg text-gray-700`}>
                                    {[`Le samedi à ${p.horaire}, à partir du ${jour(p.seance1)}`,
                                        paye ? 'Votre premier versement est reçu' : 'Carte enregistrée, rien n’a été prélevé',
                                        ...(['contrat_signe', 'carte_ok', 'paye'].includes(p.etape) ? ['Contrat signé'] : ['Prochaine étape : le contrat, que vous recevrez par courriel'])].map((l) => (
                                        <li key={l} className="flex gap-3"><Check size={22} aria-hidden="true" className="mt-1 shrink-0 text-[#8A6A2F]" /><span>{l}</span></li>
                                    ))}
                                </ul>
                                {!p.versements.length && (rendre ? (
                                    <div className={CARTE}>
                                        <p className="text-lg text-gray-700">Libérer votre place ? Votre carte sera effacée et la place ira à une autre famille. C’est sans frais.</p>
                                        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                                            <Bouton variante="secondaire" disabled={occupe} onClick={() => agir('liberer')}>Oui, la libérer</Bouton>
                                            <Bouton disabled={occupe} onClick={() => setRendre(false)}>Non, je la garde</Bouton>
                                        </div>
                                    </div>
                                ) : (
                                    <button type="button" onClick={() => setRendre(true)} className="mt-6 min-h-[44px] text-gray-700 underline underline-offset-4">Libérer ma place</button>
                                ))}
                            </>
                        )}

                        {peutConfirmer && (
                            <form onSubmit={confirmer} noValidate>
                                <h1 className={H1}>{p.statut === 'gardee' ? `Votre place vous attend, ${p.prenom}.` : `Bonjour ${p.prenom}. Il reste une place pour vous.`}</h1>
                                {p.statut === 'gardee' && (
                                    <p className="mt-4 text-lg text-gray-700">
                                        Je la garde à votre nom jusqu’au <strong>{jour(p.jusqua)}, {heure(p.jusqua)}</strong>.{' '}
                                        {p.restantes === 1 ? 'C’est la dernière.' : `Il en reste ${p.restantes} sur ${p.total}, dont la vôtre.`}
                                    </p>
                                )}
                                <ul className={`${CARTE} space-y-3 text-gray-700`}>
                                    {OBTENU.map((l) => <li key={l} className="flex gap-3"><Check size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-[#8A6A2F]" /><span>{l}</span></li>)}
                                </ul>
                                <fieldset className="mt-8">
                                    <legend className="text-xl font-serif font-bold text-[#1B263B]">Votre horaire, le samedi</legend>
                                    <div className="mt-3 grid grid-cols-2 gap-3">
                                        {Object.entries(p.libres).sort(([a], [b]) => parseInt(a, 10) - parseInt(b, 10)).map(([h, n]) => (
                                            <label key={h} className={`relative rounded-2xl border-2 px-4 py-4 text-center focus-within:ring-2 focus-within:ring-[#C5A059] focus-within:ring-offset-2 ${n === 0 ? 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-600' : horaire === h ? 'cursor-pointer border-[#1B263B] bg-white' : 'cursor-pointer border-gray-300 bg-white'}`}>
                                                <input type="radio" name="horaire" value={h} disabled={n === 0} checked={horaire === h} onChange={() => setHoraire(h)} className="mr-2 h-4 w-4 align-middle accent-[#1B263B]" />
                                                <span className="align-middle text-lg font-bold">{h}</span>
                                                <span className="mt-1 block text-sm">{n === 0 ? 'Complet' : n === 1 ? '1 place' : `${n} places`}</span>
                                            </label>
                                        ))}
                                    </div>
                                </fieldset>
                                <Echeancier p={p} />
                                <label className="mt-6 flex items-start gap-3 text-gray-700">
                                    <input type="checkbox" checked={accord} onChange={(e) => setAccord(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#1B263B]" />
                                    <span>{p.accord}</span>
                                </label>
                                <Bouton type="submit" taille="lg" className="mt-6 w-full !whitespace-normal" disabled={occupe}>{occupe ? 'Un instant…' : 'Confirmer ma place (0 $ aujourd’hui)'}</Bouton>
                                <p className="mt-3 text-sm text-gray-600">La page suivante est celle de Stripe. Je ne vois jamais votre numéro de carte. Le contrat vous arrive ensuite par courriel, et c’est lui qui vous engage.</p>
                                <p className="mt-6 text-lg"><Appel>Je préfère vous parler d’abord</Appel></p>
                            </form>
                        )}

                        {!aRegler && p.statut === 'attente' && (
                            <><h1 className={H1}>Vous êtes sur la liste d’attente.</h1><p className="mt-4 text-lg text-gray-700">Toutes les places sont prises ou gardées en ce moment. Si l’une se libère, je vous écris, dans l’ordre d’arrivée, et je vous la garde deux jours.</p></>
                        )}
                        {!aRegler && !peutConfirmer && ['liberee', 'aucune', 'gardee'].includes(p.statut) && (
                            <><h1 className={H1}>{p.ouverte && p.offre === 'groupe' ? 'Toutes les places sont prises en ce moment.' : 'Il n’y a rien à confirmer ici.'}</h1><p className="mt-4 text-lg text-gray-700">Parlons-en quinze minutes, je vous dirai franchement ce qui est possible. <Appel>Choisir un moment</Appel></p></>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default MaPlace;
