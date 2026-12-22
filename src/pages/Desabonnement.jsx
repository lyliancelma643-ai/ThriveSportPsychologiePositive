// /desabonnement#t=<jeton> : arrêt des courriels en un clic, sans compte.
// Le jeton est dans l'ancre : il n'est envoyé ni au serveur du site ni aux statistiques.
import React, { useState } from 'react';
import SEO from '../components/seo/SEO';
import { gesteParcours, jetonDeLAncre } from '../lib/parcours';

const Desabonnement = () => {
    const [etat, setEtat] = useState('pret');
    const arreter = async () => {
        setEtat('envoi');
        const r = await gesteParcours({ action: 'arreter', jeton: jetonDeLAncre() });
        setEtat(r.ok ? 'fait' : 'erreur');
    };
    return (
        <div className="bg-[#f8f9fa]">
            <SEO title="Ne plus recevoir de courriels | THRIVE" description="Arrêter les courriels de THRIVE Sport Positive." noindex />
            <div className="max-w-xl mx-auto px-4 py-16" aria-live="polite">
                {etat === 'fait' ? (
                    <>
                        <h1 className="text-3xl font-serif font-bold text-[#1B263B]">C’est fait.</h1>
                        <p className="mt-4 text-lg text-gray-700">Vous ne recevrez plus ces messages. Pour faire supprimer vos coordonnées, écrivez à info@thrivesportpositive.com.</p>
                    </>
                ) : (
                    <>
                        <h1 className="text-3xl font-serif font-bold text-[#1B263B]">Ne plus recevoir de courriels ?</h1>
                        <p className="mt-4 text-lg text-gray-700">Un clic suffit. Si vous avez un appel ou un atelier prévu, vous ne recevrez plus de rappel.</p>
                        <button type="button" onClick={arreter} disabled={etat === 'envoi'}
                            className="mt-6 rounded-full bg-[#1B263B] px-7 py-4 font-bold text-white disabled:opacity-60">
                            {etat === 'envoi' ? 'Un instant…' : 'Arrêter les courriels'}
                        </button>
                        {etat === 'erreur' && <p role="alert" className="mt-4 text-red-700">Ça n’a pas fonctionné. Écrivez à info@thrivesportpositive.com et je m’en occupe.</p>}
                    </>
                )}
            </div>
        </div>
    );
};

export default Desabonnement;
