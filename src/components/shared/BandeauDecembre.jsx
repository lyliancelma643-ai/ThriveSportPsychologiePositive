import React from 'react';
import { Link } from 'react-router-dom';
import { ATELIER, atelierAVenir, decembreGratuitActif } from '../../data/offre';
import { BANDEAU_DECEMBRE } from '../../content/textes';

// Petit bandeau « décembre gratuit ». Il s'affiche seulement tant que
// decembreGratuitActif() est vrai (jusqu'à MAISON.toutGratuitJusquAu). Ensuite, il annonce
// l'atelier gratuit jusqu'à son heure de début, puis disparaît tout seul. Placé par le gabarit (App.jsx), pas par les pages.
const BandeauDecembre = () => {
    const decembre = decembreGratuitActif();
    if (!decembre && !atelierAVenir()) return null;
    return (
        <div className="bg-[#1B263B] text-white text-sm">
            <p className="max-w-6xl mx-auto px-4 py-2.5 text-center">
                <span className="text-[#C5A059] font-semibold">{decembre ? BANDEAU_DECEMBRE.texte : `Atelier gratuit pour les parents, en visio : ${ATELIER.quand.replace(/^M/, 'm')}.`}</span>{' '}
                <Link
                    to={decembre ? '/maison' : '/atelier'}
                    className="underline underline-offset-2 hover:text-[#C5A059] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A059] rounded"
                >
                    {decembre ? BANDEAU_DECEMBRE.lien : 'M’inscrire'}
                </Link>
            </p>
        </div>
    );
};

export default BandeauDecembre;
