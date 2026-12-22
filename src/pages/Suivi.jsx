// /suivi#t=<jeton> : page privée de Lylian, ouverte depuis le courriel reçu après un appel.
// Un choix = le bon courriel part au parent. Rien sur l'enfant ne s'écrit ici.
import React, { useEffect, useState } from 'react';
import SEO from '../components/seo/SEO';
import { gesteParcours, jetonDeLAncre } from '../lib/parcours';

const CHOIX = [
    { etape: 'oui', label: 'Oui' },
    { etape: 'reflechit', label: 'Réfléchit' },
    { etape: 'non', label: 'Non' },
    { etape: 'absent', label: 'Absent à l’appel' },
    { etape: 'contrat_envoye', label: 'Contrat prêt : l’envoyer' },
    { etape: 'contrat_signe', label: 'Contrat signé' },
    { etape: 'carte_ok', label: 'Carte enregistrée' },
    { etape: 'paye', label: '1er versement reçu' },
];
const ERREURS = {
    date_requise: 'Mets la date convenue avec le parent (aujourd’hui ou plus tard).',
    lien_requis: 'Colle le lien du contrat (il commence par https://).',
    introuvable: 'Ce lien n’est plus valide.',
};
const champ = 'mt-1 w-full rounded-xl border border-gray-300 px-4 py-3 text-base';

const Suivi = () => {
    const [fiche, setFiche] = useState(null);
    const [v, setV] = useState({ etape: '', offre: 'groupe', reponse_le: '', mot: '', lien: '' });
    const [etat, setEtat] = useState('chargement');
    const [erreur, setErreur] = useState('');
    const jeton = jetonDeLAncre();

    useEffect(() => {
        gesteParcours({ action: 'lire', jeton }).then((r) => {
            if (!r.prenom) { setEtat('introuvable'); return; }
            setFiche(r);
            setV((x) => ({ ...x, offre: r.offre }));
            setEtat('pret');
        });
    }, [jeton]);

    const changer = (k) => (e) => setV({ ...v, [k]: e.target.value });
    const envoyer = async (e) => {
        e.preventDefault();
        setErreur('');
        const r = await gesteParcours({ action: 'decider', jeton, ...v });
        if (r.ok) setEtat('fait');
        else setErreur(ERREURS[r.erreur] || 'Ça n’a pas fonctionné. Réessaie dans une minute.');
    };

    return (
        <div className="bg-[#f8f9fa]">
            <SEO title="Suivi | THRIVE" description="Page privée." noindex />
            <div className="max-w-xl mx-auto px-4 py-12" aria-live="polite">
                {etat === 'chargement' && <p>Un instant…</p>}
                {etat === 'introuvable' && <p>Ce lien n’est plus valide.</p>}
                {etat === 'fait' && <h1 className="text-3xl font-serif font-bold text-[#1B263B]">C’est noté. Le courriel part dans les 5 minutes, entre 8 h et 21 h.</h1>}
                {etat === 'pret' && (
                    <form onSubmit={envoyer} className="space-y-6">
                        <h1 className="text-3xl font-serif font-bold text-[#1B263B]">{fiche.prenom} : quelle suite ?</h1>
                        <fieldset>
                            <legend className="font-semibold">Résultat</legend>
                            <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                {CHOIX.map((c) => (
                                    <label key={c.etape} className={`cursor-pointer rounded-xl border px-4 py-3 ${v.etape === c.etape ? 'border-[#1B263B] bg-white font-bold' : 'border-gray-300'}`}>
                                        <input type="radio" name="etape" value={c.etape} required checked={v.etape === c.etape} onChange={changer('etape')} className="mr-2" />
                                        {c.label}
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                        {['oui', 'reflechit'].includes(v.etape) && (
                            <>
                                <label className="block font-semibold">Offre
                                    <select value={v.offre} onChange={changer('offre')} className={champ}>
                                        <option value="groupe">Groupe, 600 $</option>
                                        <option value="individuel">Individuel, 1 500 $</option>
                                    </select>
                                </label>
                                <label className="block font-semibold">Une phrase du parent, mot pour mot (facultatif)
                                    <input value={v.mot} maxLength={300} onChange={changer('mot')} className={champ} />
                                    <span className="mt-1 block text-sm font-normal text-gray-600">Sur ce qu’il souhaite, jamais sur l’enfant. Elle est effacée après l’envoi.</span>
                                </label>
                            </>
                        )}
                        {v.etape === 'reflechit' && (
                            <label className="block font-semibold">Date convenue pour la réponse
                                <input type="date" required value={v.reponse_le} onChange={changer('reponse_le')} className={champ} />
                            </label>
                        )}
                        {['contrat_envoye', 'contrat_signe'].includes(v.etape) && (
                            <label className="block font-semibold">{v.etape === 'contrat_envoye' ? 'Lien du contrat' : 'Lien pour enregistrer la carte (facultatif)'}
                                <input type="url" required={v.etape === 'contrat_envoye'} placeholder="https://" value={v.lien} onChange={changer('lien')} className={champ} />
                            </label>
                        )}
                        {erreur && <p role="alert" className="text-red-700">{erreur}</p>}
                        <button type="submit" className="w-full rounded-full bg-[#1B263B] px-7 py-4 font-bold text-white">Enregistrer</button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default Suivi;
