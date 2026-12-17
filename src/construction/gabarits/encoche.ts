/* Le cadre des photos du Great (DIRECTION-ARTISTIQUE.md, principe 1) : la photo a des coins
   arrondis, et des textes se logent dans des encoches de son bord, comme sur l'affiche DSTRKT
   de la planche Figma (R2). Le fond de la page entre dans la photo autour de chaque texte ; le
   contour suit la longueur du texte tout seul, à toutes les tailles. Formes : css/encoche.css. */

import type { ImageDuSite } from "../../commun/types.ts";
import { html, type Html } from "../html.ts";
import { image, type OptionsImage } from "./image.ts";

/** Coin ou bord de la photo où s'ouvre l'encoche ; « gauche » et « droite » : au milieu du bord. */
export type PlaceEncoche = "haut-gauche" | "haut-droite" | "bas-gauche" | "bas-droite" | "gauche" | "droite";

export interface Encoche {
  readonly place: PlaceEncoche;
  readonly contenu: Html;
  /** Pour une encoche qui ne se montre qu'à certaines largeurs d'écran. */
  readonly classe?: string;
}

export interface OptionsCadre extends Omit<OptionsImage, "classe"> {
  /** Classe du cadre, pour sa taille et ses proportions dans la page. */
  readonly classe?: string;
}

/** L'ouverture seule : dans une photo, ou dans un aplat de couleur (gabarits/fiches.ts). */
export function baie({ place, classe, contenu }: Encoche): Html {
  return html`<div class="encoche__baie encoche__baie--${place}${classe === undefined ? "" : ` ${classe}`}">${contenu}</div>`;
}

export function photoEncochee(photo: ImageDuSite, options: OptionsCadre, encoches: readonly Encoche[]): Html {
  const { classe, ...optionsImage } = options;
  const classes = classe === undefined ? "encoche" : `encoche ${classe}`;
  return html`<div class="${classes}">
    ${image(photo, { ...optionsImage, classe: "encoche__photo" })}
    ${encoches.map(baie)}
  </div>`;
}
