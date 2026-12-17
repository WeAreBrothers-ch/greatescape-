/* La page du menu : trois cartes (tous les jours, midi, brunch), une seule à l'écran. On choisit
   dans la barre qui reste en haut ; l'adresse de la page dit laquelle est ouverte
   (« menu/#brunch »), donc un lien y mène droit et le bouton Retour marche. Tout se fait en CSS
   (css/menu.css) : sans JavaScript aussi, qui ne fait que glisser la pastille, et les trois cartes sont
   toujours écrites dans la page, pour Google et pour l'impression. Sans choix, c'est la première
   carte qui est ouverte. */

import type { ContenuGreat } from "../../commun/types.ts";
import { html, t, type Html } from "../html.ts";
import { uneCarte } from "./carte.ts";
import { entree } from "./entree.ts";
import { ouverture } from "./ouverture.ts";

function inscription(lien: string | undefined): Html {
  if (lien === undefined) return html``;
  return html`<p class="menu__lettre"><a href="${lien}" rel="noopener" target="_blank">Recevoir le menu midi chaque lundi par e-mail <span class="visuellement-cache">(nouvel onglet)</span></a></p>`;
}

export function pageMenu({ accueil, cartes, reglages }: ContenuGreat, racine: string, instant: string): Html {
  const choix = cartes.map((carte) => html`<li class="choix__onglet" data-carte="${carte.id}"><a href="#${carte.id}"><span class="choix__mot">${t(carte.onglet ?? carte.titre)}</span></a></li>`);
  return html`${entree({ titre: "Menu", photo: accueil.rubriques.menu, encoche: ouverture(reglages.horairesCuisine, "cuisine", "entree__ouverture") }, racine)}
<div class="menu">
  <nav class="choix" aria-label="Choisir un menu"><ul class="choix__liste">${choix}</ul></nav>
  <div class="page cartes">
    ${cartes.map((carte) => uneCarte(carte, racine, instant, reglages.telephone))}
    ${inscription(reglages.newsletter?.menu)}
  </div>
</div>`;
}
