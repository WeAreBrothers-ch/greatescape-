/* Quand une carte est servie : « Samedi et dimanche, de 11h30 à 15h ». Si la ligne est trop courte,
   elle se coupe après la virgule, jamais au milieu des heures (« de / 11h30 »). */

import { html, t, type Html } from "../html.ts";

const SEPARATION = ", ";

export function service(texte: string): Html {
  const [jours = texte, ...heures] = texte.split(SEPARATION);
  if (heures.length === 0) return html`${t(texte)}`;
  return html`${t(jours)}${SEPARATION}<span class="heures">${t(heures.join(SEPARATION))}</span>`;
}
