/* L'entrée d'une page intérieure (principe 1) : la ligne de la liste géante qu'on vient de
   cliquer, posée en haut de sa page. Le même mot à la même place, la même photo à sa droite, et
   dans l'encoche la seule chose à savoir tout de suite. Le contenu commence donc dès le premier
   écran, au même endroit sur toutes les pages (COMPO-08). */

import type { ImageDuSite } from "../../commun/types.ts";
import { html, type Html } from "../html.ts";
import { photoEncochee } from "./encoche.ts";

export interface Entree {
  readonly titre: string;
  readonly photo: ImageDuSite;
  readonly encoche: Html;
  readonly chapo?: Html;
}

export function entree({ titre, photo, encoche, chapo }: Entree, racine: string): Html {
  const options = { racine, tailles: "(min-width: 64em) 45vw, 96vw", classe: "entree__photo", prioritaire: true };
  return html`<header class="entree">
  <h1 class="entree__titre">${titre}</h1>
  ${photoEncochee(photo, options, [{ place: "haut-droite", contenu: encoche }])}
  ${chapo === undefined ? "" : html`<div class="entree__chapo">${chapo}</div>`}
</header>`;
}

/** Un texte d'encoche en capitales, comme l'adresse de la une. */
export function ligneEncoche(contenu: string): Html {
  return html`<p class="entree__texte">${contenu}</p>`;
}
