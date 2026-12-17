/* Les fiches des plats phares (DIRECTION-ARTISTIQUE.md, principe 6, R3) : un aplat de couleur par
   plat, sa photo, son nom en grand, sa composition ; le prix se loge dans l'encoche. Trois par
   carte, sur une rangée, avant la liste : elles montrent par où commencer. La liste qui suit
   reste complète, chaque plat dans sa rubrique. Les couleurs tournent seules : css/fiches.css. */

import type { Carte, Plat } from "../../commun/types.ts";
import { html, t, type Html } from "../html.ts";
import { baie, photoEncochee, type Encoche } from "./encoche.ts";

const TAILLES = "(min-width: 64em) 26vw, 20rem";

export function platsPhares(carte: Carte): readonly Plat[] {
  return carte.rubriques.flatMap((rubrique) => rubrique.plats.filter((plat) => plat.fiche !== undefined));
}

function encochePrix({ prix }: Plat): readonly Encoche[] {
  return prix === undefined ? [] : [{ place: "haut-droite", contenu: html`<p class="fiche__prix">${t(prix)}</p>` }];
}

function mentionProvisoire({ fiche }: Plat): readonly Encoche[] {
  return fiche?.photoProvisoire === true ? [{ place: "bas-gauche", contenu: html`<p class="fiche__mention">Photo provisoire</p>` }] : [];
}

function ficheDuPlat(plat: Plat, racine: string): Html {
  const image = plat.fiche?.image;
  const tete = image === undefined
    ? encochePrix(plat).map(baie)
    : photoEncochee(image, { racine, tailles: TAILLES, classe: "fiche__photo" }, [...encochePrix(plat), ...mentionProvisoire(plat)]);
  const description = plat.description === undefined ? "" : html`<p class="fiche__description">${t(plat.description)}</p>`;
  return html`<article class="fiche${image === undefined ? " fiche--sans-photo" : ""}">
    ${tete}
    <div class="fiche__texte"><h4 class="fiche__nom">${t(plat.nom)}</h4>${description}</div>
  </article>`;
}

export function fiches(plats: readonly Plat[], racine: string): Html {
  return html`<div class="fiches">${plats.map((plat) => ficheDuPlat(plat, racine))}</div>`;
}
