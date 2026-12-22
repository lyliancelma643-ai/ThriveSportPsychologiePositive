// Appels aux Edge Functions du parcours (désabonnement, suivi d'appel, place, séance).
import { supabase } from './supabase';

export const jetonDeLAncre = () =>
    typeof window === 'undefined' ? '' : new URLSearchParams(window.location.hash.slice(1)).get('t') || '';

async function appeler(fonction, corps) {
    const { data, error } = await supabase.functions.invoke(fonction, { body: corps });
    if (!error) return data ?? {};
    // Réponse 4xx : le corps porte la raison.
    return (await error.context?.json?.().catch(() => null)) || { erreur: 'reseau' };
}
export const gesteParcours = (corps) => appeler('parcours-geste', corps);
export const placeParcours = (corps) => appeler('parcours-place', corps);
export const seanceParcours = (corps) => appeler('parcours-seance', corps);
