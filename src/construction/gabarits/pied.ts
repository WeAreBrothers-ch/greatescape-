/* Le pied de page : un aplat vert forêt (demande d'Eliott du 12.12.2026),
   avec ce qu'on cherche en dernier : l'adresse, le téléphone, les horaires. */

import { regrouperHoraires } from "../../commun/horaires.ts";
import { majusculeInitiale } from "../../commun/typo-fr.ts";
import type { Reglages } from "../../commun/types.ts";
import { html, t, type Html } from "../html.ts";

export function tableHoraires(horaires: Reglages["horairesBar"], legende: string): Html {
  const lignes = regrouperHoraires(horaires).map(
    (ligne) => html`<div class="horaires__ligne"><dt>${majusculeInitiale(ligne.jours)}</dt><dd>${ligne.plage}</dd></div>`,
  );
  return html`<dl class="horaires" aria-label="${legende}">${lignes}</dl>`;
}

export function pied(racine: string, reglages: Reglages): Html {
  const { adresse, telephone } = reglages;
  return html`<footer class="pied">
  <a class="pied__logo" href="${racine}"><img src="${racine}images/logo-clair.svg" alt="The Great Escape, accueil" width="478" height="364" loading="lazy"></a>
  <div class="pied__bloc">
    <h2 class="pied__titre">Réserver</h2>
    <p>Uniquement par téléphone.</p>
    <p><a class="pied__fort" href="tel:${telephone.international}">${telephone.affiche}</a></p>
    <p><a href="mailto:${reglages.email}">${reglages.email}</a></p>
  </div>
  <div class="pied__bloc">
    <h2 class="pied__titre">Adresse</h2>
    <p>${adresse.rue}<br>${adresse.npa} ${adresse.ville}</p>
    <p><a href="${reglages.carte}" rel="noopener" target="_blank">Itinéraire <span class="visuellement-cache">(Google Maps, nouvel onglet)</span><span aria-hidden="true">↗</span></a></p>
  </div>
  <div class="pied__bloc">
    <h2 class="pied__titre">Le bar est ouvert</h2>
    ${tableHoraires(reglages.horairesBar, "Horaires du bar")}
    <p class="pied__note">${t(reglages.remarqueHoraires)}</p>
  </div>
  <ul class="pied__reseaux" aria-label="Le Great sur les réseaux">
    <li><a href="${reglages.instagram.lien}" rel="noopener" target="_blank">Instagram <span class="visuellement-cache">(nouvel onglet)</span><span aria-hidden="true">↗</span></a></li>
    <li><a href="${reglages.facebook.lien}" rel="noopener" target="_blank">Facebook <span class="visuellement-cache">(nouvel onglet)</span><span aria-hidden="true">↗</span></a></li>
  </ul>
</footer>`;
}
