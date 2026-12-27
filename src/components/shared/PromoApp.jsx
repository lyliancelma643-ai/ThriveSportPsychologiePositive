// Offre de l’app, texte approuvé par Lylian le 27 déc. 2026. Sans prix barré : 14,99 $ n’a jamais été demandé.
import React from 'react';
import Bouton from './Bouton';
import { MAISON, formatPrix } from '../../data/offre';

const APP_STORE = 'https://apps.apple.com/ca/app/id6825060631';

const PromoApp = () => (
    <div className="max-w-xl mx-auto text-center rounded-[2rem] border-2 border-[#C5A059] bg-white p-7 sm:p-9 shadow-lg">
        <h3 className="text-2xl font-serif font-bold text-[#1B263B]">{MAISON.nom}</h3>
        <p className="mt-3 text-4xl sm:text-5xl font-serif font-bold text-[#1B263B]">Gratuit en ce moment</p>
        <p className="mt-4 text-lg text-gray-700">
            Prix prévu plus tard : {formatPrix(MAISON.prixMensuel)}/mois. Inscrivez-vous, sans carte de crédit.
        </p>
        <Bouton href={APP_STORE} nouvelOnglet taille="lg" className="mt-6 w-full">Installer l’app sur iPhone</Bouton>
    </div>
);

export default PromoApp;
