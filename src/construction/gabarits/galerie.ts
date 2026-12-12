/* Les photos d'appoint, deux par deux à côté d'une photo principale (menu, bar) : coins arrondis
   comme toutes les photos du site, et leur légende logée en capitales dans l'encoche du bas
   (principe 1). Dans le menu, la légende est le titre d'une rubrique : un lien vers elle. */

import type { PhotoDAppoint } from "../../commun/types.ts";
import { html, t, type Html } from "../html.ts";
import { photoEncochee, type Encoche } from "./encoche.ts";

export interface OptionsGalerie {
  readonly racine: string;
  /** Largeur affichée d'une photo, pour `sizes`. */
  readonly tailles: string;
  /** L'adresse vers laquelle mène une légende ; sans elle, la légende est un simple texte. */
  readonly lien?: (legende: string) => string;
}

function legende(texte: string, lien: OptionsGalerie["lien"]): Html {
  return lien === undefined
    ? html`<span class="galerie__legende">${t(texte)}</span>`
    : html`<a class="galerie__legende" href="${lien(texte)}">${t(texte)}</a>`;
}

export function galerie(photos: readonly PhotoDAppoint[] | undefined, options: OptionsGalerie): Html {
  if (photos === undefined) return html``;
  const elements = photos.map((photo) => {
    const encoches: readonly Encoche[] = photo.legende === undefined
      ? []
      : [{ place: "bas-gauche", contenu: legende(photo.legende, options.lien) }];
    return html`<li>${photoEncochee(photo.image, { racine: options.racine, tailles: options.tailles, classe: "galerie__photo" }, encoches)}</li>`;
  });
  return html`<ul class="galerie">${elements}</ul>`;
}
