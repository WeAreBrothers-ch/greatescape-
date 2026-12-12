/* Ce qui est encore d'actualité à un instant donné. Le site ne montre jamais un match
   joué, un menu midi d'une semaine passée ou une affiche périmée : il les retire seul,
   à la construction (ici) et dans le navigateur (navigateur/fraicheur.ts), avec la même règle. */

import { dateDe, decaler, finDuJour } from "./temps.ts";
import type { Affiche, Carte, Match } from "./types.ts";

/** Un match reste affiché pendant qu'il se joue : deux heures et demie après le coup d'envoi. */
export const DUREE_MATCH_MINUTES = 150;

export function finDuMatch(match: Match): string {
  return decaler(match.debut, DUREE_MATCH_MINUTES);
}

export function matchsAVenir(matchs: readonly Match[], instant: string): readonly Match[] {
  return matchs
    .filter((match) => finDuMatch(match) >= instant)
    .toSorted((a, b) => a.debut.localeCompare(b.debut));
}

export interface JourDeMatchs {
  readonly date: string;
  readonly matchs: readonly Match[];
  /** Fin du dernier match du jour : le jour disparaît avec lui. */
  readonly fin: string;
}

export function parJour(matchs: readonly Match[]): readonly JourDeMatchs[] {
  const jours = new Map<string, Match[]>();
  for (const match of matchs) {
    const date = dateDe(match.debut);
    jours.set(date, [...(jours.get(date) ?? []), match]);
  }
  return [...jours.entries()].map(([date, duJour]) => ({
    date,
    matchs: duJour,
    fin: duJour.map(finDuMatch).toSorted().at(-1) ?? finDuJour(date),
  }));
}

/** Jusqu'à quand un contenu daté reste affiché ; `undefined` : sans limite. */
export function limite(contenu: { readonly au?: string }): string | undefined {
  return contenu.au === undefined ? undefined : finDuJour(contenu.au);
}

export function enCours(contenu: { readonly au?: string }, instant: string): boolean {
  const fin = limite(contenu);
  return fin === undefined || instant <= fin;
}

export function cartesEnCours(cartes: readonly Carte[], instant: string): readonly Carte[] {
  return cartes.filter((carte) => enCours(carte, instant));
}

export function affichesEnCours(affiches: readonly Affiche[], instant: string): readonly Affiche[] {
  return affiches.filter((affiche) => enCours(affiche, instant));
}
