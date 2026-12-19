/* Le pied de page : un aplat vert forêt (demande d'Eliott du 12.12.2026),
   avec ce qu'on cherche en dernier, dans l'ordre demandé par Anaïs le 18.12.2026 : l'adresse,
   puis réserver (téléphone, e-mail, réseaux), puis les horaires. */

import { regrouperHoraires } from "../../commun/horaires.ts";
import { majusculeInitiale } from "../../commun/typo-fr.ts";
import type { Reglages } from "../../commun/types.ts";
import { html, t, type Html } from "../html.ts";

/** Les jours en deux lettres, LU MA ME JE VE SA DI (demande d'Anaïs du 18.12.2026) ; le nom
    entier reste lisible au survol et par les lecteurs d'écran. « lundi – jeudi » devient
    « LU – JE », « vendredi et samedi » devient « VE – SA ». */
function joursCourts(jours: string): Html {
  const noms = jours.split(/ – | et /);
  const abreges = noms.map((nom) => html`<abbr title="${majusculeInitiale(nom)}">${nom.slice(0, 2).toUpperCase()}</abbr>`);
  const [premier, dernier] = abreges;
  return dernier === undefined ? html`${premier ?? ""}` : html`${premier ?? ""} – ${dernier}`;
}

export function tableHoraires(horaires: Reglages["horairesBar"], legende: string): Html {
  const lignes = regrouperHoraires(horaires).map(
    (ligne) => html`<div class="horaires__ligne"><dt>${joursCourts(ligne.jours)}</dt><dd>${ligne.plage}</dd></div>`,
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
  <div class="pied__bloc">
    <h2 class="pied__titre">Adresse</h2>
    <p><a href="${reglages.carte}" rel="noopener" target="_blank">${adresse.rue}<br>${adresse.npa} ${adresse.ville}<span class="visuellement-cache"> (itinéraire sur Google Maps, nouvel onglet)</span></a></p>
  </div>
  <div class="pied__bloc">
    <h2 class="pied__titre">Réserver</h2>
    <p><a class="pied__fort" href="tel:${telephone.international}">${telephone.affiche}</a></p>
    <p>Uniquement par téléphone.</p>
    <p class="pied__mail"><a href="mailto:${reglages.email}">${reglages.email}</a></p>
    <ul class="pied__reseaux" aria-label="Le Great sur les réseaux">${liensReseaux(reglages)}</ul>
  </div>
  <div class="pied__bloc">
    <h2 class="pied__titre">Horaires</h2>
    ${tableHoraires(reglages.horairesBar, "Horaires du bar")}
    <p class="pied__note">${t(reglages.remarqueHoraires)}</p>
  </div>
  <a class="pied__logo" href="${racine}"><img src="${racine}images/logo-clair.svg" alt="The Great Escape, accueil" width="478" height="364" loading="lazy"></a>
</footer>`;
}
