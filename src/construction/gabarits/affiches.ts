/* « À l'affiche » (principe 4) : les vraies affiches du Great (D5, D6, D7), en grand,
   chacune retirée seule après sa date. */

import { affichesEnCours, limite } from "../../commun/calendrier.ts";
import type { Affiche } from "../../commun/types.ts";
import { attribut, html, t, type Html } from "../html.ts";
import { image } from "./image.ts";

function uneAffiche(affiche: Affiche, racine: string, index: number): Html {
  const fin = limite(affiche);
  const jusqua = fin === undefined ? "" : html` data-jusqua="${fin}"`;
  return html`<li class="affiche affiche--${index + 1}"${jusqua}>
    <div class="grain affiche__image">${image(affiche.image, { racine, tailles: index === 0 ? "(min-width: 64em) 40vw, 88vw" : "(min-width: 64em) 26vw, 88vw", classe: "grain__image" })}</div>
    <h3 class="affiche__nom">${t(affiche.titre)}</h3>
    <p class="affiche__quand">${t(affiche.quand)}</p>
    <p class="affiche__texte">${t(affiche.texte)}</p>
    <p class="affiche__suite"><a class="affiche__lien" href="${racine}${affiche.lien.href}">${t(affiche.lien.libelle)}</a></p>
  </li>`;
}

/** La section disparaît avec sa dernière affiche ; une affiche sans date la garde toujours. */
function finDeLaSection(affiches: readonly Affiche[]): string | undefined {
  const fins = affiches.map(limite);
  if (fins.some((fin) => fin === undefined)) return undefined;
  return fins.toSorted().at(-1);
}

export function affiches(toutes: readonly Affiche[], racine: string, instant: string): Html {
  const enCours = affichesEnCours(toutes, instant);
  if (enCours.length === 0) return html``;
  const fin = finDeLaSection(enCours);
  return html`<section class="affiches" aria-labelledby="titre-affiches"${fin === undefined ? "" : html` data-jusqua="${fin}"`}>
  <h2 class="affiches__titre" id="titre-affiches">À l’affiche</h2>
  <ul class="affiches__liste" data-fraicheur>${enCours.map((affiche, index) => uneAffiche(affiche, racine, index))}<li data-si-vide${attribut("hidden", true)}>Rien à l’affiche pour l’instant.</li></ul>
</section>`;
}
