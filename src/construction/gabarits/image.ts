/* Une image du site en plusieurs largeurs (préparées par npm run images) : le navigateur
   choisit la plus légère qui suffit. Largeur et hauteur toujours posées (pas de saut, UI-31). */

import type { ImageDuSite } from "../../commun/types.ts";
import { html, t, type Html } from "../html.ts";

export interface OptionsImage {
  readonly racine: string;
  /** Largeur affichée, pour `sizes` (« (min-width: 64em) 50vw, 100vw »). */
  readonly tailles: string;
  readonly classe?: string;
  /** Image du premier écran : chargée tout de suite, en priorité (jamais en lazy-load). */
  readonly prioritaire?: boolean;
  /** Purement décorative : `alt` vide et cachée aux lecteurs d'écran. */
  readonly decorative?: boolean;
}

export function source(image: Pick<ImageDuSite, "nom">, largeur: number, racine: string): string {
  return `${racine}images/${image.nom}-${largeur}.webp`;
}

export function image(img: ImageDuSite, options: OptionsImage): Html {
  const largeurs = img.largeurs.toSorted((a, b) => a - b);
  const moyenne = largeurs[Math.floor((largeurs.length - 1) / 2)] ?? img.largeurs[0] ?? 0;
  const srcset = largeurs.map((largeur) => `${source(img, largeur, options.racine)} ${largeur}w`).join(", ");
  const chargement = options.prioritaire === true
    ? html` fetchpriority="high" loading="eager"`
    : html` loading="lazy"`;
  const classe = options.classe === undefined ? "" : html` class="${options.classe}"`;
  return html`<img${classe} src="${source(img, moyenne, options.racine)}" srcset="${srcset}" sizes="${options.tailles}" width="${img.largeur}" height="${img.hauteur}" alt="${options.decorative === true ? "" : t(img.alt)}" decoding="async"${chargement}>`;
}
