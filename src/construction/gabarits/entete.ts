/* L'en-tête : la barre de navigation, une bande vert forêt à l'arrondi des photos.
   Les quatre rubriques restent visibles sur téléphone (UI-01) ; le numéro sert à réserver. */

import type { Reglages } from "../../commun/types.ts";
import { attribut, html, type Html } from "../html.ts";
import { RUBRIQUES, type IdPage } from "./rubriques.ts";

export function entete(page: IdPage, racine: string, reglages: Reglages): Html {
  // Le même en-tête sur toutes les pages : le logo aussi sur l'accueil (demande d'Anaïs, 18.12.2026)
  const logo = html`<a class="panneau__logo" href="${racine}"${attribut('aria-current="page"', page === "accueil")}><img src="${racine}images/logo-clair.svg" alt="The Great Escape, accueil" width="478" height="364"></a>`;
  const liens = RUBRIQUES.map((rubrique) => {
    const courante = rubrique.id === page;
    return html`<li><a href="${racine}${rubrique.chemin}"${attribut('aria-current="page"', courante)}>${rubrique.libelle}</a></li>`;
  });
  return html`<header class="entete">
  <nav class="panneau" aria-label="Rubriques">
    ${logo}
    <ul class="panneau__liens">${liens}</ul>
    <a class="panneau__tel" href="tel:${reglages.telephone.international}"><span class="panneau__tel-mot">Réserver</span> <span class="panneau__tel-num">${reglages.telephone.affiche}</span></a>
  </nav>
</header>`;
}
