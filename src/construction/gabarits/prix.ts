/* Un nom et son prix, reliés par des points comme sur une carte tapée à la machine : les plats du
   menu et les offres de « À l'affiche » s'écrivent pareil. Forme : css/base.css. */

import { html, t, type Html } from "../html.ts";

export function lignePrix(nom: string, prix: string | undefined): Html {
  const montant = prix === undefined ? "" : html`<span class="prix__montant">${t(prix)}</span>`;
  return html`<p class="prix"><span class="prix__nom">${t(nom)}</span>${montant}</p>`;
}
