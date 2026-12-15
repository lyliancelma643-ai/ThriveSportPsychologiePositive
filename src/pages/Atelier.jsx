// Page « Atelier parents » du 28 décembre 2026 (en visio).
// Aucune question sur l’enfant (Loi 25). Le lien de la visio n’est jamais publié ici.

import React from 'react';
import { CalendarDays, Clock, Video } from 'lucide-react';
import SEO from '../components/seo/SEO';
import FormulaireDemande from '../components/shared/FormulaireDemande';
import { FORMULAIRES } from '../content/textes';

const SEO_PAGE = {
    title: 'Atelier gratuit pour les parents, en visio, le 28 décembre | THRIVE',
    description:
        'Quand votre enfant lâche dès que c’est difficile : quoi dire, quoi faire. Atelier gratuit de 45 minutes pour les parents, le lundi 28 décembre à 12 h (heure de Montréal).',
};

const PRATIQUE = [
    { icone: CalendarDays, texte: 'Lundi 28 décembre à 12 h (heure de Montréal), en visio' },
    { icone: Clock, texte: '45 minutes, sans préparation' },
    { icone: Video, texte: 'Gratuit, pour les parents' },
];

const Atelier = () => (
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
