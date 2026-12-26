// /reserver : la page à donner partout (bio Instagram, Facebook, LinkedIn, affiche, bouche-à-oreille).
// Trois portes, toutes gratuites : l'atelier en visio, une place en groupe, l'individuel.
// Liens courts par canal : /r/<canal> et /visio/<canal> (vercel.json).
import React from 'react';
import { Link } from 'react-router-dom';
import { User, Users, Video } from 'lucide-react';
import SEO from '../components/seo/SEO';
import Bouton from '../components/shared/Bouton';
import { ATELIER, PROGRAMMES, atelierAVenir } from '../data/offre';

const PORTES = [
    {
        id: 'atelier',
        icone: Video,
        surtitre: 'Pour vous, en visio',
        titre: 'L’atelier gratuit pour les parents',
        texte: 'Quand votre enfant lâche dès que c’est difficile : quoi dire, quoi faire. Vous repartez avec trois phrases à essayer le soir même.',
        details: [`${ATELIER.quand}, 45 minutes`, 'De chez vous, caméra facultative'],
        bouton: 'M’inscrire à l’atelier',
        to: '/atelier',
    },
    {
        id: 'groupe',
        icone: Users,
        surtitre: 'Pour votre enfant, en personne',
        titre: 'Une place dans un petit groupe',
        texte: 'Treize samedis de sport à 4 enfants et 2 adultes, pour apprendre à persévérer et à trouver sa place avec les autres.',
        details: ['Dès le samedi 30 janvier, sur le Plateau-Mont-Royal', '8 places en tout', 'Rien à payer avant la 1re séance'],
        bouton: 'Réserver une place en groupe',
        to: '/cohorte-fondatrice#reserver',
    },
    {
        id: 'individuel',
        icone: User,
        surtitre: 'Pour votre enfant, en personne',
        titre: 'L’accompagnement individuel',
        texte: `${PROGRAMMES.individuel.resume} On commence par se parler quinze minutes, pour voir si c’est la bonne formule.`,
        details: ['L’horaire se choisit ensemble', 'Appel gratuit, sans engagement', 'Rien à payer avant la 1re séance'],
        bouton: 'Demander une place en individuel',
        to: '/accompagnements?programme=individuel#reserver',
    },
];

const Reserver = () => {
    const portes = PORTES.filter((p) => p.id !== 'atelier' || atelierAVenir());
    return (
        <>
            <SEO
                title={atelierAVenir() ? 'Réserver gratuitement : atelier en visio, groupe ou individuel | THRIVE' : 'Réserver gratuitement : groupe ou individuel | THRIVE'}
                description={atelierAVenir() ? 'Trois façons de commencer avec THRIVE, à Montréal ou de chez vous : l’atelier gratuit pour les parents, une place en petit groupe, ou l’accompagnement individuel. Réserver est gratuit.' : 'Deux façons de commencer avec THRIVE à Montréal : une place en petit groupe ou l’accompagnement individuel. Réserver est gratuit.'}
            />
            <div className="bg-[#f8f9fa]">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
                    <header className="max-w-2xl">
                        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-[#1B263B] leading-tight">Par où voulez-vous commencer ?</h1>
                        <p className="mt-4 text-xl text-gray-700 leading-relaxed">Réserver est gratuit. Vous laissez votre prénom, votre courriel et votre téléphone, rien sur votre enfant.</p>
                    </header>
                    <ul className={`mt-8 grid gap-6 ${portes.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}`}>
                        {portes.map(({ id, icone: Icone, surtitre, titre, texte, details, bouton, to }) => (
                            <li key={id} className="flex flex-col bg-white rounded-[2rem] p-6 sm:p-7 border border-gray-100 shadow-sm">
                                <p className="flex items-center gap-2.5 text-base font-semibold text-[#6F7A5A]">
                                    <Icone size={22} aria-hidden="true" className="shrink-0" />
                                    {surtitre}
                                </p>
                                <h2 className="mt-3 text-2xl font-serif font-bold text-[#1B263B] leading-snug">{titre}</h2>
                                <p className="mt-3 text-gray-700 leading-relaxed">{texte}</p>
                                <ul className="mt-4 mb-6 space-y-1.5 text-gray-700 list-disc pl-5 marker:text-[#C5A059]">
                                    {details.map((d) => <li key={d}>{d}</li>)}
                                </ul>
                                <Bouton to={to} className="mt-auto w-full !whitespace-normal">{bouton}</Bouton>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-8 text-lg text-gray-700">
                        Vous hésitez ?{' '}
                        <Link to="/appel" className="font-semibold text-[#1B263B] underline underline-offset-4">Parlons-en quinze minutes, gratuitement</Link>.
                    </p>
                </div>
            </div>
        </>
    );
};

export default Reserver;
