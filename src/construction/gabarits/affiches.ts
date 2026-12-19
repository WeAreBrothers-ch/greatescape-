/* « À l'affiche » (principe 4) : les événements du Great qui ont une date, chacun sur un grand aplat
   de couleur avec sa vraie affiche (D5, D6), son nom en très grand et ses prix, retiré seul après
   sa date. Le titre se loge dans l'encoche du premier aplat, quel qu'il soit. Le recrutement, sans
   date, reste sur la page des infos. */

import { affichesEnCours, limite } from "../../commun/calendrier.ts";
import type { Affiche } from "../../commun/types.ts";
import { html, t, type Html } from "../html.ts";
import { baie } from "./encoche.ts";
import { image } from "./image.ts";
import { lignePrix } from "./prix.ts";

/** Le nom se tape si grand qu'un mot de plus de neuf lettres sortirait de sa colonne. */
const LETTRES_EN_GRAND = 9;

function nom({ titre }: Affiche): Html {
  const long = titre.split(/[\s-]+/u).some((mot) => mot.length > LETTRES_EN_GRAND);
  return html`<h3 class="affiche__nom${long ? " affiche__nom--long" : ""}">${t(titre)}</h3>`;
}

function offres({ prix }: Affiche): Html {
  if (prix === undefined) return html``;
  return html`<ul class="affiche__offres">${prix.map((ligne) => html`<li>${lignePrix(ligne.nom, ligne.prix)}</li>`)}</ul>`;
}

function uneAffiche(affiche: Affiche, racine: string, fin: string): Html {
  return html`<li class="affiche" data-jusqua="${fin}">
    ${nom(affiche)}
    <div class="affiche__detail">
      <p class="affiche__quand">${t(affiche.quand)}</p>
      <p class="affiche__texte">${t(affiche.texte)}</p>
      ${offres(affiche)}
      <p class="affiche__suite"><a class="bouton affiche__lien" href="${racine}${affiche.lien.href}">${t(affiche.lien.libelle)}</a></p>
    </div>
    <div class="grain affiche__image">${image(affiche.image, { racine, tailles: "(min-width: 48em) 36rem, 84vw", classe: "grain__image" })}</div>
  </li>`;
}

/** La section disparaît avec son dernier événement. */
export function affiches(toutes: readonly Affiche[], racine: string, instant: string): Html {
  const datees = affichesEnCours(toutes, instant).flatMap((affiche) => {
    const fin = limite(affiche);
    return fin === undefined ? [] : [{ affiche, fin }];
  });
  const derniere = datees.map(({ fin }) => fin).toSorted().at(-1);
  if (derniere === undefined) return html``;
  return html`<section class="affiches" aria-labelledby="titre-affiches" data-jusqua="${derniere}">
  ${baie({ place: "haut-gauche", contenu: html`<h2 class="affiches__titre" id="titre-affiches">À l’affiche</h2>` })}
  <ul class="affiches__liste">${datees.map(({ affiche, fin }) => uneAffiche(affiche, racine, fin))}</ul>
</section>`;
}
