/* L'entrée d'une page intérieure, sur le modèle de la une (principe 1, R2) : le nom de la page
   en lettres géantes, à la taille de la rubrique qu'on vient de cliquer dans la liste géante,
   puis une photo du lieu dont les encoches portent ce qu'il faut savoir tout de suite.
   Sans photo (page du bar, dont les photos suivent), le nom est suivi de son introduction. */

import type { ImageDuSite, Reglages } from "../../commun/types.ts";
import { html, type Html } from "../html.ts";
import { photoEncochee, type Encoche } from "./encoche.ts";

export interface AfficheDePage {
  readonly photo: ImageDuSite;
  readonly encoches: readonly Encoche[];
}

export interface Entree {
  readonly titre: string;
  readonly affiche?: AfficheDePage;
  readonly chapo?: Html;
}

function afficheDePage(affiche: AfficheDePage | undefined, racine: string): Html {
  if (affiche === undefined) return html``;
  const options = { racine, tailles: "(min-width: 48em) 96vw, 175vw", classe: "entree__photo", prioritaire: true };
  return photoEncochee(affiche.photo, options, affiche.encoches);
}

export function entree(page: Entree, racine: string): Html {
  const chapo = page.chapo === undefined ? "" : html`<div class="entree__chapo">${page.chapo}</div>`;
  return html`<header class="entree">
  <h1 class="entree__titre">${page.titre}</h1>
  ${afficheDePage(page.affiche, racine)}
  ${chapo}
</header>`;
}

/** Un texte d'encoche en capitales, comme l'adresse de la une. */
export function ligneEncoche(contenu: Html | string): Html {
  return html`<p class="entree__texte">${contenu}</p>`;
}

/** Le téléphone en grand dans une encoche, pour réserver. */
export function reserverEncoche(etiquette: string, telephone: Reglages["telephone"]): Html {
  return html`${ligneEncoche(etiquette)}<p class="entree__fort"><a href="tel:${telephone.international}">${telephone.affiche}</a></p>`;
}
