// /seance#t=<jeton> : page privée de Lylian, le jour de la séance 1 et de la 7e.
// Il coche les familles présentes, puis prélève. La base vérifie la date, le contrat et le montant.
import React, { useCallback, useEffect, useState } from 'react';
import SEO from '../components/seo/SEO';
import Bouton from '../components/shared/Bouton';
import { jetonDeLAncre, seanceParcours } from '../lib/parcours';

const ETATS = { paye: 'Payé', echec: 'Refusé par la banque : le parent a reçu un lien', en_cours: 'En cours', a_reessayer: 'Pas de réponse de Stripe : réessaie dans 10 minutes', contrat_non_signe: 'Contrat non signé', sans_carte: 'Pas de carte', trop_tot: 'Trop tôt', paiement_ouvert: 'Le parent est en train de payer' };
const argent = (c) => `${(c / 100).toLocaleString('fr-CA', { minimumFractionDigits: c % 100 ? 2 : 0 })} $`;

const Seance = () => {
    const [s, setS] = useState(null);
    const [coches, setCoches] = useState([]);
    const [etat, setEtat] = useState('chargement');
    const [erreur, setErreur] = useState('');
    const [sur, setSur] = useState(false);

    const recevoir = useCallback((r) => {
        if (r.erreur) { setErreur(r.erreur === 'introuvable' ? '' : 'Ça n’a pas fonctionné. Réessaie dans une minute.'); setEtat((e) => (e === 'chargement' ? 'introuvable' : 'pret')); return; }
        setS(r); setCoches([]); setSur(false); setEtat('pret');
    }, []);
    useEffect(() => { seanceParcours({ action: 'lire', jeton: jetonDeLAncre() }).then(recevoir); }, [recevoir]);

    const prelever = async () => {
        setErreur(''); setEtat('envoi');
        recevoir(await seanceParcours({ action: 'prelever', jeton: jetonDeLAncre(), presents: coches }));
    };
    const total = s ? s.familles.filter((f) => coches.includes(f.id)).reduce((n, f) => n + f.montant_cents, 0) : 0;

    return (
        <div className="bg-[#f8f9fa]">
            <SEO title="Séance | THRIVE" description="Page privée." noindex />
            <div className="max-w-xl mx-auto px-4 py-10" aria-live="polite">
                {etat === 'chargement' && <p>Un instant…</p>}
                {etat === 'introuvable' && <h1 className="text-3xl font-serif font-bold text-[#1B263B]">Ce lien n’est pas ouvert. Il marche de 12 h avant la séance à 7 jours après.</h1>}
                {s && (
                    <>
                        <h1 className="text-3xl font-serif font-bold text-[#1B263B]">Séance {s.rang === 1 ? '1' : '7'} : qui est là ?</h1>
                        <p className="mt-3 text-lg text-gray-700">{s.commencee ? 'Coche les familles présentes, puis prélève le versement.' : 'La séance n’a pas commencé. Le prélèvement s’ouvre à l’heure de début, c’est la loi.'}</p>
                        {erreur && <p role="alert" className="mt-4 text-red-700">{erreur}</p>}
                        <ul className="mt-6 space-y-3">
                            {s.familles.map((f) => {
                                const note = ETATS[s.resultats?.[f.id]] || ETATS[f.versement] || (f.signe ? '' : ETATS.contrat_non_signe);
                                const possible = s.commencee && f.signe && !['paye', 'en_cours'].includes(f.versement);
                                return (
                                    <li key={f.id}>
                                        <label className={`flex min-h-[56px] items-center gap-4 rounded-2xl border bg-white px-5 py-3 ${coches.includes(f.id) ? 'border-[#1B263B]' : 'border-gray-200'}`}>
                                            <input type="checkbox" disabled={!possible || etat === 'envoi'} checked={coches.includes(f.id)} className="h-6 w-6 shrink-0 accent-[#1B263B]"
                                                onChange={(e) => { setSur(false); setCoches(e.target.checked ? [...coches, f.id] : coches.filter((x) => x !== f.id)); }} />
                                            <span className="min-w-0 flex-1"><strong className="text-[#1B263B]">{f.prenom}</strong>, {f.horaire}{note && <span className="block text-sm text-gray-700">{note}</span>}</span>
                                            <span className="whitespace-nowrap text-gray-700">{argent(f.montant_cents)}</span>
                                        </label>
                                    </li>
                                );
                            })}
                            {!s.familles.length && <li className="text-gray-700">Aucune place confirmée.</li>}
                        </ul>
                        {coches.length > 0 && !sur && <Bouton taille="lg" className="mt-6 w-full" onClick={() => setSur(true)}>Prélever {argent(total)}</Bouton>}
                        {sur && (
                            <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5">
                                <p className="text-lg text-gray-700">{coches.length === 1 ? 'Une famille' : `${coches.length} familles`}, {argent(total)} en tout. La séance a commencé et ces enfants sont là ?</p>
                                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                                    <Bouton disabled={etat === 'envoi'} onClick={prelever}>{etat === 'envoi' ? 'Un instant…' : 'Oui, prélever'}</Bouton>
                                    <Bouton variante="secondaire" disabled={etat === 'envoi'} onClick={() => setSur(false)}>Attends</Bouton>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default Seance;
