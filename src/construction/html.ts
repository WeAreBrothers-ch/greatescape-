/* Écrire du HTML sans risque : toute valeur insérée dans un gabarit est échappée,
   sauf ce qui est déjà du HTML (le résultat d'un autre gabarit). */

import { typographier } from "../commun/typo-fr.ts";

export class Html {
  readonly valeur: string;

  constructor(valeur: string) {
    this.valeur = valeur;
  }

  toString(): string {
    return this.valeur;
  }
}

export type Insertion = Html | string | number | false | null | undefined | readonly Insertion[];

const ECHAPPEMENTS: Readonly<Record<string, string>> = {
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
};

export function echapper(texte: string): string {
  return texte.replace(/[&<>"']/gu, (signe) => ECHAPPEMENTS[signe] ?? signe);
}

function rendre(insertion: Insertion): string {
  if (insertion instanceof Html) return insertion.valeur;
  if (Array.isArray(insertion)) return insertion.map((element: Insertion) => rendre(element)).join("");
  if (insertion === false || insertion === null || insertion === undefined) return "";
  return echapper(String(insertion));
}

export function html(chaines: TemplateStringsArray, ...insertions: readonly Insertion[]): Html {
  let resultat = chaines[0] ?? "";
  insertions.forEach((insertion, index) => {
    resultat += rendre(insertion) + (chaines[index + 1] ?? "");
  });
  return new Html(resultat);
}

/** Du texte du bar, corrigé selon la typographie romande (sera échappé à l'insertion). */
export function t(texte: string): string {
  return typographier(texte);
}

/** Un attribut présent seulement si la condition est vraie : `${attribut("hidden", cache)}`. */
export function attribut(nom: string, present: boolean): Html {
  return new Html(present ? ` ${nom}` : "");
}
