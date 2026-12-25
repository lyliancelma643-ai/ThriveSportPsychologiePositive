import React from 'react';
import { Link } from 'react-router-dom';
import { ATELIER, MAISON, atelierAVenir } from '../../data/offre';
import { BANDEAU_GRATUIT } from '../../content/textes';

// Petit bandeau en haut du site. Il annonce l'atelier gratuit jusqu'à son heure de début,
// puis la gratuité de l'app tant que MAISON.toutGratuit est vrai. Placé par le gabarit (App.jsx), pas par les pages.
const BandeauDecembre = () => {
    const atelier = atelierAVenir();
    if (!atelier && !MAISON.toutGratuit) return null;
    return (
        <div className="bg-[#1B263B] text-white text-sm">
            <p className="max-w-6xl mx-auto px-4 py-2.5 text-center">
                <span className="text-[#C5A059] font-semibold">{atelier ? `Atelier gratuit pour les parents, en visio : ${ATELIER.quand.replace(/^M/, 'm')}.` : BANDEAU_GRATUIT.texte}</span>{' '}
                <Link
                    to={atelier ? '/atelier' : '/maison'}
                    className="underline underline-offset-2 hover:text-[#C5A059] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A059] rounded"
                >
                    {atelier ? 'M’inscrire' : BANDEAU_GRATUIT.lien}
                </Link>
            </p>
        </div>
    );
};

export default BandeauDecembre;
