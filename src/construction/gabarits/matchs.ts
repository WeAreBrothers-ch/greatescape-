/* La page des matchs : le programme de la semaine, un jour par rangée, la date à gauche et les
   matchs à droite, dans l'ordre des heures. Un match disparaît deux heures et demie après le coup
   d'envoi, un jour avec son dernier match. */

import { finDuMatch, matchsAVenir, parJour } from "../../commun/calendrier.ts";
import { dateLongue, heureDe, heureMatch } from "../../commun/temps.ts";
import { majusculeInitiale } from "../../commun/typo-fr.ts";
import type { ContenuGreat, Match, Sport } from "../../commun/types.ts";
import { attribut, html, t, type Html } from "../html.ts";
import { entree, ligneEncoche } from "./entree.ts";

const SPORTS: Readonly<Record<Sport, string>> = { foot: "Foot", rugby: "Rugby", hockey: "Hockey" };

function ligne(match: Match): Html {
  return html`<li class="match" data-jusqua="${finDuMatch(match)}">
    <span class="match__heure">${heureMatch(heureDe(match.debut))}</span>
    <span class="match__affiche">${t(match.affiche)}</span>
    <span class="match__sport">${SPORTS[match.sport]}</span>
  </li>`;
}

function inscription(lien: string | undefined): Html {
  if (lien === undefined) return html``;
  return html`<p class="matchs__lettre"><a href="${lien}" rel="noopener" target="_blank">Recevoir le programme chaque semaine par e-mail <span class="visuellement-cache">(nouvel onglet)</span></a></p>`;
}

export function pageMatchs(contenu: ContenuGreat, racine: string, instant: string): Html {
  const { reglages } = contenu;
  const jours = parJour(matchsAVenir(contenu.matchs, instant));
  const sections = jours.map((jour) => html`<section class="rangee jour" data-jusqua="${jour.fin}" aria-labelledby="jour-${jour.date}">
    <h2 class="rangee__titre jour__titre" id="jour-${jour.date}">${majusculeInitiale(dateLongue(jour.date))}</h2>
    <ul class="rangee__contenu jour__matchs">${jour.matchs.map(ligne)}</ul>
  </section>`);
  return html`${entree({ titre: "Matchs", photo: contenu.accueil.rubriques.matchs, encoche: ligneEncoche(Object.values(SPORTS).join(", ")) }, racine)}
<div class="page page--matchs">
  <div class="programme" data-fraicheur>
    ${sections}
    <section class="rangee" aria-labelledby="titre-semaine" data-si-vide${attribut("hidden", jours.length > 0)}>
      <h2 class="rangee__titre" id="titre-semaine">Cette semaine</h2>
      <p class="rangee__contenu">Pas de match annoncé pour l’instant.</p>
    </section>
  </div>
  <section class="rangee matchs__demande" aria-labelledby="titre-autre-match">
    <h2 class="rangee__titre" id="titre-autre-match">Un autre match ?</h2>
    <div class="rangee__contenu">
      <p>Dites-nous lequel : <a href="mailto:${reglages.email}">${reglages.email}</a></p>
      ${inscription(reglages.newsletter?.matchs)}
    </div>
  </section>
</div>`;
}
