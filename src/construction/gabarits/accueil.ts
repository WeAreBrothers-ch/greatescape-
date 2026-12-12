/* L'accueil : la une, deux phrases sur le Great et une photo qui porte l'ouverture et le
   téléphone dans son encoche (principe 1), la liste géante, les affiches. */

import type { ContenuGreat, Horaires } from "../../commun/types.ts";
import { html, t, type Html } from "../html.ts";
import { affiches } from "./affiches.ts";
import { photoEncochee } from "./encoche.ts";
import { listeGeante } from "./liste-geante.ts";
import { une } from "./une.ts";

/** Rempli dans le navigateur à l'heure du visiteur (navigateur/ouverture.ts) ; caché sans JavaScript. */
export function ouverture(horaires: Horaires, classe: string): Html {
  return html`<p class="ouverture ${classe}" data-ouverture="${JSON.stringify(horaires)}" hidden></p>`;
}

/** Sur ordinateur, la photo prend la colonne des photos de la liste géante, juste dessous. */
function presentation(contenu: ContenuGreat, racine: string): Html {
  const { reglages } = contenu;
  const pratique = html`<div class="presentation__pratique">
    ${ouverture(reglages.horairesBar, "presentation__ouverture")}
    <p><a class="presentation__tel" href="tel:${reglages.telephone.international}">Réserver une table : ${reglages.telephone.affiche}</a></p>
  </div>`;
  const photo = photoEncochee(
    contenu.accueil.photoPresentation,
    { racine, tailles: "(min-width: 64em) 55vw, (min-width: 48em) 30rem, 100vw", classe: "presentation__photo" },
    [{ place: "bas-gauche", contenu: pratique }],
  );
  return html`<section class="presentation" aria-label="Le Great en deux phrases">
  <p class="presentation__texte">${t(contenu.accueil.presentation)}</p>
  ${photo}
</section>`;
}

export function pageAccueil(contenu: ContenuGreat, racine: string, instant: string): Html {
  return html`${une(contenu.accueil, contenu.reglages, racine)}
${presentation(contenu, racine)}
${listeGeante(contenu, racine, instant)}
${affiches(contenu.affiches, racine, instant)}`;
}
