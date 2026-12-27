// Page « Cohorte fondatrice » (départ le 30 janvier 2027), pour les parents d'enfants de 8 à 11 ans.
// Mise en page : formulaire fixe à gauche (en haut sur téléphone), contexte qui défile à droite.
// Prix, nombre de séances et d'enfants : lus dans src/data/offre.js (PROGRAMMES.groupe).
// AUCUNE donnée sur l'enfant n'est demandée ici : la prise de rendez-vous passe par /appel (Loi 25).

import React from 'react';
import { ArrowRight, CalendarDays, Check, Clock, MapPin, Users } from 'lucide-react';
import SEO from '../components/seo/SEO';
import Bouton from '../components/shared/Bouton';
import FormulaireDemande from '../components/shared/FormulaireDemande';
import Faq from '../components/shared/Faq';
import { ACCUEIL, FORMULAIRES } from '../content/textes';
import { APPEL, ENTREPRISE, GARANTIE, MAISON, PROGRAMMES, formatPrix, prixGroupe, atelierAVenir, parSeance } from '../data/offre';
import photoFondateur from '../assets/lylian-celma.webp';
import schemaAvantApres from '../assets/cohorte-avant-apres.jpg';

const G = PROGRAMMES.groupe;
const PRIX = prixGroupe();
const GROUPES = 2;
const PLACES_TOTAL = GROUPES * G.enfantsMax; // 8 places

const SEO_PAGE = {
    title: 'Cohorte fondatrice THRIVE — 13 ateliers sportifs dès le 30 janvier 2027',
    description:
        'Parents d’enfants de 8 à 11 ans qui lâchent quand c’est dur ou restent à l’écart : 13 ateliers sportifs en petit groupe à Montréal, dès le samedi 30 janvier 2027.',
};

const PORTRAITS = [
    {
        parcours: 'Parcours Oser',
        titre: 'Il abandonne dès que ça devient difficile',
        texte: 'Il commence une activité avec plaisir, puis, quand ça se complique, vous l’entendez dire « je ne veux plus ». Vous aimeriez qu’il puisse rester un peu plus longtemps dans l’effort, à son rythme, avec des adultes qui l’encouragent.',
    },
    {
        parcours: 'Parcours Lien',
        titre: 'Elle reste en retrait du groupe',
        texte: 'Sur le bord du terrain ou au fond de la salle, elle regarde les autres jouer. Vous voyez qu’elle a du mal à trouver sa place. Vous aimeriez qu’elle vive de petites réussites avec d’autres enfants, dans un cadre rassurant.',
    },
];

const ETAPES = [
    { titre: 'Séance 1', texte: 'Le bilan de départ, puis le parcours choisi avec vous : Oser ou Lien.' },
    { titre: 'Séance 7', texte: 'Une mesure à mi-parcours, des nouvelles pour vous et le deuxième versement.' },
    { titre: 'Séance 13', texte: 'La dernière mesure et un bilan écrit, au nom de votre enfant.' },
];

const PRATIQUE = [
    { icone: CalendarDays, titre: 'Horaires', texte: 'Samedi 9 h ou 10 h 10. Vous choisissez une plage.' },
    { icone: MapPin, titre: 'Lieu', texte: ENTREPRISE.lieu },
    { icone: Users, titre: 'Encadrement', texte: `${GROUPES} groupes de ${G.enfantsMax} enfants, 2 adultes par groupe` },
    { icone: Clock, titre: 'Début', texte: 'Samedi 30 janvier 2027' },
];

const FAQ = [
    {
        q: 'Mon enfant n’aime pas le sport. Est-ce quand même pour lui ?',
        r: 'Oui. Les ateliers sont multisports et se jouent à petite échelle : personne n’est évalué sur sa performance. Le sport sert de terrain pour essayer, recommencer et jouer avec les autres. L’appel de 15 minutes sert aussi à voir ensemble si le cadre lui convient.',
    },
    {
        q: 'Et s’il manque une séance ?',
        r: 'Il reprend la semaine suivante avec son groupe. Le défi de la semaine et les activités THRIVE Maison l’aident à rattraper.',
    },
    {
        q: `Comment se passe l’appel de ${APPEL.duree} ?`,
        r: `C’est une conversation gratuite et sans engagement. Vous me parlez de ce que vous observez chez votre enfant, je vous explique les ateliers et nous voyons si la cohorte vous convient. Vous choisissez un créneau en ligne ou demandez à être rappelé. Aucune information sur votre enfant n’est demandée pour réserver.`,
    },
    {
        q: 'Qui encadre les ateliers ?',
        r: `Deux adultes sont présents à chaque atelier, pour ${G.enfantsMax} enfants. Je les anime moi-même avec un coach. Je suis entraîneur et j’ai étudié la psychologie à l’Université de Montréal.`,
    },
];

const H2 = 'text-2xl sm:text-3xl font-serif font-bold text-[#1B263B]';

const CohorteFondatrice = () => (
    <>
        <SEO title={SEO_PAGE.title} description={SEO_PAGE.description} />

        <div className="bg-[#f8f9fa]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 grid gap-10 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:gap-14 items-start">
                {/* Formulaire : en haut sur téléphone, colonne fixe à gauche sur ordinateur */}
                <aside id="reserver" className="scroll-mt-24 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto rounded-[2rem]">
                    <FormulaireDemande
                        type="cohorte"
                        titre={FORMULAIRES.cohorte.titre}
                        texte={`${PLACES_TOTAL} places : ${GROUPES} groupes de ${G.enfantsMax} enfants, 2 adultes par groupe. On commence par un appel gratuit de ${APPEL.duree}, sans engagement.`}
                        boutonLabel={FORMULAIRES.cohorte.envoyer}
                        className="!p-6 sm:!p-7"
                    />
                </aside>

                {/* Contexte : défile à droite */}
                <div className="min-w-0 space-y-14">
                    <header>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#6F7A5A] mb-3">Places limitées</p>
                        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-[#1B263B] leading-tight">
                            Cohorte fondatrice — 30 janvier 2027
                        </h1>
                        <p className="mt-4 text-xl text-gray-700 leading-relaxed">
                            Pour les parents d’enfants de 8 à 11 ans qui lâchent quand c’est dur, ou qui restent à l’écart.
                        </p>
                    </header>

                    {atelierAVenir() && (
                        <section aria-labelledby="atelier-parents" className="-mt-6 bg-white rounded-[2rem] p-6 sm:p-7 border-2 border-[#C5A059] shadow-sm">
                            <h2 id="atelier-parents" className="text-xl sm:text-2xl font-serif font-bold text-[#1B263B] leading-snug">
                                Atelier gratuit pour les parents, en visio, le mardi 12 janvier à 20 h (heure de Montréal), 45 minutes.
                            </h2>
                            <p className="mt-2 text-lg text-gray-700 leading-relaxed">
                                Quand votre enfant lâche dès que c’est difficile : quoi dire, quoi faire.
                            </p>
                            <Bouton to="/atelier" className="mt-5 w-full sm:w-auto" icone={<ArrowRight size={18} aria-hidden="true" />}>
                                Réserver ma place à l’atelier
                            </Bouton>
                        </section>
                    )}

                    <figure>
                        <img
                            src={schemaAvantApres}
                            alt="Schéma en deux scènes : à gauche, un enfant seul, la tête baissée, à l’écart d’un groupe qui joue ; à droite, le même enfant au sommet d’un petit escalier, entouré du groupe, qui se tape dans la main."
                            width="2000"
                            height="1125"
                            loading="lazy"
                            className="w-full h-auto rounded-[2rem] border border-gray-100 shadow-sm"
                        />
                        <figcaption className="mt-2 text-center text-sm text-gray-600">Ce que nous travaillons ensemble.</figcaption>
                    </figure>

                    <section aria-labelledby="pour-qui">
                        <h2 id="pour-qui" className={H2}>Pour qui</h2>
                        <div className="mt-5 grid gap-5 sm:grid-cols-2">
                            {PORTRAITS.map((p) => (
                                <div key={p.parcours} className="bg-white rounded-[2rem] p-6 border border-gray-100 shadow-sm">
                                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#6F7A5A]">{p.parcours}</p>
                                    <h3 className="mt-2 text-xl font-serif font-bold text-[#1B263B] leading-snug">{p.titre}</h3>
                                    <p className="mt-2 text-gray-700 leading-relaxed">{p.texte}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section aria-labelledby="ateliers">
                        <h2 id="ateliers" className={H2}>Ce qui se passe en 13 ateliers</h2>
                        <p className="mt-3 text-lg text-gray-700 leading-relaxed">
                            {G.seances} ateliers sportifs multisports de {G.dureeSeance}, un par semaine. Ils s’appuient sur la psychologie positive et le développement positif par le sport : le sport sert de terrain pour apprendre à persévérer, à oser et à créer des liens.
                        </p>
                        <ol className="mt-5 grid gap-4 sm:grid-cols-3">
                            {ETAPES.map((e, i) => (
                                <li key={e.titre} className="bg-white rounded-[2rem] p-5 border border-gray-100 shadow-sm">
                                    <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C5A059] text-[#1B263B] font-serif font-bold">
                                        {i + 1}
                                    </span>
                                    <h3 className="mt-3 font-serif font-bold text-[#1B263B]">{e.titre}</h3>
                                    <p className="mt-1 text-gray-700 leading-relaxed">{e.texte}</p>
                                </li>
                            ))}
                        </ol>
                    </section>

                    <section aria-labelledby="pratique">
                        <h2 id="pratique" className={H2}>Infos pratiques</h2>
                        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                            {PRATIQUE.map(({ icone: Icone, titre, texte }) => (
                                <div key={titre} className="flex items-start gap-3 bg-white rounded-[2rem] p-5 border border-gray-100 shadow-sm">
                                    <Icone size={22} aria-hidden="true" className="mt-0.5 shrink-0 text-[#8A6A2F]" />
                                    <div>
                                        <dt className="font-serif font-bold text-[#1B263B]">{titre}</dt>
                                        <dd className="mt-0.5 text-gray-700 leading-relaxed">{texte}</dd>
                                    </div>
                                </div>
                            ))}
                        </dl>
                    </section>

                    <section aria-labelledby="prix-titre" id="prix">
                        <h2 id="prix-titre" className={H2}>Prix et garantie</h2>
                        <div className="mt-5 bg-[#1B263B] text-white rounded-[2rem] p-7 sm:p-9 shadow-xl">
                            <p className="text-lg text-white/80">{parSeance(PRIX, PROGRAMMES.groupe.seances)}</p>
                            <p className="flex flex-wrap items-baseline gap-x-3">
                                <span className="text-5xl font-serif font-bold text-[#C5A059]">{formatPrix(PRIX)}</span>
                                <span className="text-lg text-white/90">pour les {PROGRAMMES.groupe.seances} séances, plus taxes</span>
                            </p>
                            <p className="mt-2 text-white/95">
                                Rien à payer aujourd’hui. {formatPrix(PRIX / 2)} au début de la 1<sup>re</sup> séance, {formatPrix(PRIX / 2)} à la 7<sup>e</sup>, plus taxes.
                            </p>
                            <ul className="mt-4 space-y-2 text-white/95">
                                <li className="flex items-start gap-3">
                                    <Check size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-[#C5A059]" />
                                    <span>L’app {MAISON.nom} incluse</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <Check size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-[#C5A059]" />
                                    <span>Places limitées : {G.enfantsMax} enfants par groupe</span>
                                </li>
                            </ul>
                            <div className="mt-6 rounded-2xl bg-white/10 border border-white/15 p-5">
                                <h3 className="font-serif font-bold text-lg text-[#C5A059]">Garantie</h3>
                                <p className="mt-1 text-white/95 leading-relaxed">
                                    Après la 2<sup>e</sup> séance, si ce n’est pas pour vous, on vous rembourse.
                                </p>
                                <p className="mt-2 text-sm text-white/80 leading-relaxed">{GARANTIE}</p>
                            </div>
                        </div>
                    </section>

                    <section aria-labelledby="fondateur" className="grid gap-6 sm:grid-cols-[10rem_1fr] items-start">
                        <img
                            src={photoFondateur}
                            alt="Lylian Celma, fondateur de THRIVE Sport Positive, en polo THRIVE"
                            width="900"
                            height="900"
                            loading="lazy"
                            className="w-40 h-40 sm:w-full sm:h-auto aspect-square rounded-[2rem] shadow-lg object-cover"
                        />
                        <div>
                            <h2 id="fondateur" className={H2}>{ACCUEIL.fondateur.titre}</h2>
                            <p className="mt-3 text-gray-700 leading-relaxed">{ACCUEIL.fondateur.texte}</p>
                            <ul className="mt-4 space-y-2">
                                {ACCUEIL.fondateur.competences.map((c) => (
                                    <li key={c} className="flex items-start gap-2.5 text-gray-700 leading-snug">
                                        <Check size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-[#8A6A2F]" />
                                        <span>{c}</span>
                                    </li>
                                ))}
                            </ul>
                            <Bouton to="/a-propos" variante="secondaire" className="mt-5" icone={<ArrowRight size={18} aria-hidden="true" />}>
                                {ACCUEIL.fondateur.lien}
                            </Bouton>
                        </div>
                    </section>

                    <section aria-labelledby="faq">
                        <h2 id="faq" className={H2}>Vos questions</h2>
                        <Faq items={FAQ} className="mt-5 !mx-0 !max-w-none" />
                    </section>

                    <p className="lg:hidden text-center">
                        <a href="#reserver" className="font-semibold text-[#1B263B] underline underline-offset-4">
                            Remonter au formulaire
                        </a>
                    </p>
                </div>
            </div>
        </div>
    </>
);

export default CohorteFondatrice;
