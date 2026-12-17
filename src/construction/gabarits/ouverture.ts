/* « Ouvert maintenant, jusqu'à 1h » : écrit dans le navigateur, à l'heure de Lausanne
   (navigateur/ouverture.ts) ; caché sans JavaScript. */

import type { Service } from "../../commun/horaires.ts";
import type { Horaires } from "../../commun/types.ts";
import { html, type Html } from "../html.ts";

export function ouverture(horaires: Horaires, service: Service, classe: string): Html {
  return html`<p class="ouverture ${classe}" data-ouverture="${JSON.stringify(horaires)}" data-service="${service}" hidden></p>`;
}
