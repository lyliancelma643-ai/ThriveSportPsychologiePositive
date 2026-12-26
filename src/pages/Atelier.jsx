// Page « Atelier parents » du 12 janvier 2027 (en visio).
// Aucune question sur l’enfant (Loi 25). Le lien de la visio n’est jamais publié ici.

import React from 'react';
import { CalendarDays, Clock, Video } from 'lucide-react';
import SEO from '../components/seo/SEO';
import FormulaireDemande from '../components/shared/FormulaireDemande';
import Bouton from '../components/shared/Bouton';
import { FORMULAIRES } from '../content/textes';
import { ATELIER } from '../data/offre';

const SEO_PAGE = {
    title: 'Atelier gratuit pour les parents, en visio, le 12 janvier | THRIVE',
    description:
        'Quand votre enfant lâche dès que c’est difficile : quoi dire, quoi faire. Atelier gratuit de 45 minutes pour les parents, le mardi 12 janvier à 20 h (heure de Montréal).',
};

const PRATIQUE = [
    { icone: CalendarDays, texte: 'Mardi 12 janvier à 20 h (heure de Montréal), en visio' },
    { icone: Clock, texte: '45 minutes, sans préparation' },
    { icone: Video, texte: 'Gratuit, pour les parents' },
];

const EnPause = () => (
    <>
        <SEO title="Atelier pour les parents en pause | THRIVE" description="L’atelier pour les parents est en pause pour le moment." />
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1B263B] leading-tight">L’atelier pour les parents est en pause.</h1>
            <p className="mt-4 text-lg text-gray-700">Il n’aura pas lieu le 12 janvier. Vous pouvez toujours nous parler de votre enfant ou réserver une place.</p>
            <Bouton to="/reserver" className="mt-8 w-full sm:w-auto">Voir les autres façons de commencer</Bouton>
        </div>
    </>
);

const Atelier = () => ATELIER.enPause ? <EnPause /> : (
    <>
        <SEO title={SEO_PAGE.title} description={SEO_PAGE.description} />

        <div className="bg-[#f8f9fa]">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-14 items-start">
                <header>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#6F7A5A] mb-3">Atelier gratuit pour les parents</p>
                    <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1B263B] leading-tight">
                        Quand votre enfant lâche dès que c’est difficile : quoi dire, quoi faire.
                    </h1>
                    <ul className="mt-6 space-y-3">
                        {PRATIQUE.map(({ icone: Icone, texte }) => (
                            <li key={texte} className="flex items-start gap-3 text-lg text-gray-700 leading-snug">
                                <Icone size={22} aria-hidden="true" className="mt-0.5 shrink-0 text-[#8A6A2F]" />
                                <span>{texte}</span>
                            </li>
                        ))}
                    </ul>
                </header>

                <div id="reserver" className="scroll-mt-24">
                    <FormulaireDemande
                        type="atelier"
                        titre={FORMULAIRES.atelier.titre}
                        boutonLabel={FORMULAIRES.atelier.envoyer}
                        className="!p-6 sm:!p-7"
                    />
                </div>
            </div>
        </div>
    </>
);

export default Atelier;
