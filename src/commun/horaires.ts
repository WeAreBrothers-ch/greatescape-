/* Les horaires du bar : est-ce ouvert maintenant, jusqu'à quand, et sinon quand ça rouvre.
   Une plage qui ferme plus tôt qu'elle n'ouvre se termine le lendemain (10:00 → 01:00). */

import { dateDe, decaler, heureCourte, heureDe, jourDe } from "./temps.ts";
import { JOURS, type Horaires, type Jour, type Plage } from "./types.ts";

export interface Statut {
  readonly ouvert: boolean;
  readonly phrase: string;
}

function deborde(plage: Plage): boolean {
  return plage.fermeture <= plage.ouverture;
}

function ouvertDansLaPlage(plage: Plage, heure: string): boolean {
  if (heure < plage.ouverture) return false;
  return deborde(plage) || heure < plage.fermeture;
}

function prochaineOuverture(horaires: Horaires, instant: string): string | undefined {
  const aujourdhui = horaires[jourDe(instant)];
  if (aujourdhui !== null && heureDe(instant) < aujourdhui.ouverture) {
    return `ouvre aujourd’hui à ${heureCourte(aujourdhui.ouverture)}`;
  }
  for (let ecart = 1; ecart <= 7; ecart += 1) {
    const jour = jourDe(decaler(dateDe(instant), ecart * 24 * 60));
    const plage = horaires[jour];
    if (plage === null) continue;
    const quand = ecart === 1 ? "demain" : jour;
    return `ouvre ${quand} à ${heureCourte(plage.ouverture)}`;
  }
  return undefined;
}

/** De quoi on donne les horaires : le bar entier, ou sa cuisine, qui ferme plus tôt. */
export const SERVICES = ["bar", "cuisine"] as const;
export type Service = (typeof SERVICES)[number];

const FORMULES: Readonly<Record<Service, { readonly ouvert: string; readonly ferme: string }>> = {
  bar: { ouvert: "Ouvert maintenant", ferme: "Fermé pour l’instant" },
  cuisine: { ouvert: "Cuisine ouverte", ferme: "Cuisine fermée" },
};

/** Ouvert ou fermé à cet instant (heure de Lausanne), dit en une phrase. */
export function statutOuverture(horaires: Horaires, instant: string, service: Service = "bar"): Statut {
  const formule = FORMULES[service];
  const heure = heureDe(instant);
  const veille = horaires[jourDe(decaler(dateDe(instant), -24 * 60))];
  if (veille !== null && deborde(veille) && heure < veille.fermeture) {
    return { ouvert: true, phrase: `${formule.ouvert}, jusqu’à ${heureCourte(veille.fermeture)}` };
  }
  const aujourdhui = horaires[jourDe(instant)];
  if (aujourdhui !== null && ouvertDansLaPlage(aujourdhui, heure)) {
    return { ouvert: true, phrase: `${formule.ouvert}, jusqu’à ${heureCourte(aujourdhui.fermeture)}` };
  }
  const prochaine = prochaineOuverture(horaires, instant);
  return { ouvert: false, phrase: prochaine === undefined ? formule.ferme : `${formule.ferme}, ${prochaine}` };
}

export interface LigneHoraire {
  readonly jours: string;
  readonly plage: string;
}

function memePlage(a: Plage | null, b: Plage | null): boolean {
  return a?.ouverture === b?.ouverture && a?.fermeture === b?.fermeture;
}

function nommer(premier: Jour, dernier: Jour): string {
  if (premier === dernier) return premier;
  const suivant = JOURS[JOURS.indexOf(premier) + 1];
  return suivant === dernier ? `${premier} et ${dernier}` : `${premier} – ${dernier}`;
}

/** Les jours aux mêmes horaires regroupés : « lundi – jeudi : 10h – 1h ». */
export function regrouperHoraires(horaires: Horaires): readonly LigneHoraire[] {
  const lignes: LigneHoraire[] = [];
  let debut = 0;
  for (let index = 1; index <= JOURS.length; index += 1) {
    const precedent = JOURS[index - 1];
    const courant = JOURS[index];
    if (precedent === undefined) continue;
    if (courant !== undefined && memePlage(horaires[precedent], horaires[courant])) continue;
    const premier = JOURS[debut] ?? precedent;
    const plage = horaires[precedent];
    lignes.push({
      jours: nommer(premier, precedent),
      plage: plage === null ? "fermé" : `${heureCourte(plage.ouverture)} – ${heureCourte(plage.fermeture)}`,
    });
    debut = index;
  }
  return lignes;
}
