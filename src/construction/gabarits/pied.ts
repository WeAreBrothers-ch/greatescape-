/* Le pied de page : un aplat vert forêt (demande d'Eliott du 12.12.2026). Il finit toutes les
   pages de la même façon : d'abord l'action, réserver par téléphone, en grand ; puis, plus petit,
   où, quand et comment écrire. */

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

function lienSortant(href: string, libelle: string, precision: string): Html {
  return html`<a href="${href}" rel="noopener" target="_blank">${libelle} <span class="visuellement-cache">(${precision})</span></a>`;
}

export function lienItineraire(reglages: Reglages): Html {
  return lienSortant(reglages.carte, "Itinéraire", "Google Maps, nouvel onglet");
}

export function liensReseaux(reglages: Reglages): Html {
  return html`<li>${lienSortant(reglages.instagram.lien, "Instagram", "nouvel onglet")}</li><li>${lienSortant(reglages.facebook.lien, "Facebook", "nouvel onglet")}</li>`;
}

export function pied(racine: string, reglages: Reglages): Html {
  const { adresse, telephone } = reglages;
  return html`<footer class="pied">
  <div class="pied__reserver">
    <h2 class="pied__appel">Réserver une table</h2>
    <p><a class="pied__telephone" href="tel:${telephone.international}">${telephone.affiche}</a></p>
  </div>
  <div class="pied__bloc">
    <h2 class="pied__titre">Adresse</h2>
    <p>${adresse.rue}<br>${adresse.npa} ${adresse.ville}</p>
    <p>${lienItineraire(reglages)}</p>
  </div>
  <div class="pied__bloc">
    <h2 class="pied__titre">Le bar est ouvert</h2>
    ${tableHoraires(reglages.horairesBar, "Horaires du bar")}
    <p class="pied__note">${t(reglages.remarqueHoraires)}</p>
  </div>
  <div class="pied__bloc">
    <h2 class="pied__titre">Écrire et suivre</h2>
    <ul class="pied__liens"><li><a href="mailto:${reglages.email}">${reglages.email}</a></li>${liensReseaux(reglages)}</ul>
  </div>
  <a class="pied__logo" href="${racine}"><img src="${racine}images/logo-clair.svg" alt="The Great Escape, accueil" width="478" height="364" loading="lazy"></a>
</footer>`;
}
