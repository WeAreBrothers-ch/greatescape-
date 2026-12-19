/* L'accueil, dans l'ordre du visiteur : la une (où on est), deux phrases et le téléphone (ce que
   c'est, comment réserver), la liste géante (où aller), les événements du moment. */

import type { ContenuGreat } from "../../commun/types.ts";
import { html, t, type Html } from "../html.ts";
import { affiches } from "./affiches.ts";
import { listeGeante } from "./liste-geante.ts";
import { ouverture } from "./ouverture.ts";
import { une } from "./une.ts";

/** Aucune photo ici : ce passage calme sépare la grande photo de la une et la liste géante. */
function presentation({ accueil, reglages }: ContenuGreat): Html {
  const { affiche, international } = reglages.telephone;
  return html`<section class="presentation" aria-label="Le Great en deux phrases">
  <div class="presentation__gauche">
    ${ouverture(reglages.horairesBar, "bar", "presentation__ouverture")}
    <p class="presentation__texte">${t(accueil.presentation)}</p>
  </div>
  <p class="presentation__reserver"><a class="bouton" href="tel:${international}">Réserver : ${affiche}</a></p>
</section>`;
}

export function pageAccueil(contenu: ContenuGreat, racine: string, instant: string): Html {
  return html`${une(contenu.accueil, contenu.reglages, racine)}
${presentation(contenu)}
${listeGeante(contenu, racine, instant)}
${affiches(contenu.affiches, racine, instant)}`;
}
