/* L'accueil : la une, deux phrases sur le Great avec l'ouverture au-dessus, puis une photo
   à l'encoche vide : le téléphone est dans la barre du menu (demande d'Anaïs du 18.12.2026). Puis
   la liste géante et les affiches. */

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
  const photo = photoEncochee(
    contenu.accueil.photoPresentation,
    { racine, tailles: "(min-width: 64em) 55vw, (min-width: 48em) 30rem, 100vw", classe: "presentation__photo" },
    /* L'encoche reste, vide : sa forme suffit (demande d'Anaïs du 18.12.2026) */
    [{ place: "bas-gauche", contenu: html`<div class="presentation__vide" aria-hidden="true"></div>` }],
  );
  return html`<section class="presentation" aria-label="Le Great en deux phrases">
  <div class="presentation__gauche">
    ${ouverture(reglages.horairesBar, "presentation__ouverture")}
    <p class="presentation__texte">${t(contenu.accueil.presentation)}</p>
  </div>
  ${photo}
</section>`;
}

export function pageAccueil(contenu: ContenuGreat, racine: string, instant: string): Html {
  return html`${une(contenu.accueil, contenu.reglages, racine)}
${presentation(contenu, racine)}
${listeGeante(contenu, racine, instant)}
${affiches(contenu.affiches, racine, instant)}`;
}
