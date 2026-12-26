// APERÇU : texte non approuvé, à ne pas mettre en ligne tel quel.
// ?promo=barre  : prix prévu barré en rouge (version demandée)
// par défaut    : même offre, prix prévu écrit sans le barrer (version conseillée)
import React from 'react';
import { useLocation } from 'react-router-dom';
import Bouton from './Bouton';
import { MAISON, formatPrix } from '../../data/offre';

const APP_STORE = 'https://apps.apple.com/ca/app/id6825060631';

const PromoApp = () => {
    const barre = new URLSearchParams(useLocation().search).get('promo') === 'barre';
    return (
        <div className="max-w-xl mx-auto text-center rounded-[2rem] border-2 border-[#C5A059] bg-white p-7 sm:p-9 shadow-lg">
            <h3 className="text-2xl font-serif font-bold text-[#1B263B]">{MAISON.nom}</h3>
            {barre && (
                <p className="mt-4 text-xl text-[#B42318]">
                    <span className="line-through">Prix prévu : {formatPrix(MAISON.prixMensuel)}/mois</span>
                </p>
            )}
            <p className="mt-2 text-5xl font-serif font-bold text-[#1B263B]">Gratuit</p>
            <p className="mt-3 text-lg text-gray-700">
                {barre
                    ? 'Gratuit pour les Fêtes. Inscrivez-vous, sans carte de crédit.'
                    : 'Gratuit en ce moment. Inscrivez-vous, sans carte de crédit.'}
            </p>
            <Bouton href={APP_STORE} nouvelOnglet taille="lg" className="mt-6 w-full">Installer l’app sur iPhone</Bouton>
            {!barre && (
                <p className="mt-3 text-sm text-gray-600">
                    Prix prévu plus tard : {formatPrix(MAISON.prixMensuel)} par mois ou {formatPrix(MAISON.prixAnnuel)} par année.
                </p>
            )}
        </div>
    );
};

export default PromoApp;
