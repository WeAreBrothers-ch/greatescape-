/* La une de l'accueil (principe 1) : la structure de l'affiche DSTRKT (R2) avec la matière du
   Great. Le nom en très grand sur toute la largeur, la terrasse dessous, et dans les encoches de
   son bord l'adresse, l'année d'ouverture et le logo ; en bas, ce qu'est le lieu. */

import type { Accueil, Reglages } from "../../commun/types.ts";
import { html, t, type Html } from "../html.ts";
import { photoEncochee } from "./encoche.ts";

export function une(accueil: Accueil, reglages: Reglages, racine: string): Html {
  const { adresse } = reglages;
  const encoches = [
    { place: "haut-droite", contenu: html`<p class="une__adresse">${adresse.rue}, ${adresse.ville}</p>` },
    { place: "droite", contenu: html`<p class="une__annee">${t(accueil.une.encoche)}</p>` },
    { place: "bas-gauche", contenu: html`<img class="une__logo" src="${racine}images/logo.svg" alt="" width="478" height="364">` },
  ] as const;
  return html`<section class="une" aria-labelledby="titre-accueil">
  <h1 class="une__titre" id="titre-accueil">${t(accueil.une.titre)}</h1>
  ${photoEncochee(accueil.photos.terrasse, { racine, tailles: "(min-width: 48em) 96vw, 175vw", classe: "une__photo", prioritaire: true }, encoches)}
  <p class="une__pied">${t(accueil.une.pied)}</p>
</section>`;
}
