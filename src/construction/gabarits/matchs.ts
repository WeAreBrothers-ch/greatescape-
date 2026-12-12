/* La page des matchs : le programme de la semaine, jour par jour. Un match disparaît
   deux heures et demie après le coup d'envoi, un jour avec son dernier match.
   L'entrée : la salle des matchs, l'écran, les sports et le téléphone dans ses encoches. */

import { finDuMatch, matchsAVenir, parJour } from "../../commun/calendrier.ts";
import { dateLongue, heureDe, heureMatch } from "../../commun/temps.ts";
import { majusculeInitiale } from "../../commun/typo-fr.ts";
import type { ContenuGreat, Match, Sport } from "../../commun/types.ts";
import { attribut, html, t, type Html } from "../html.ts";
import { entree, ligneEncoche, reserverEncoche } from "./entree.ts";

const SPORTS: Readonly<Record<Sport, string>> = { foot: "Foot", rugby: "Rugby", hockey: "Hockey" };

function ligne(match: Match): Html {
  return html`<li class="match" data-jusqua="${finDuMatch(match)}">
    <span class="match__heure">${heureMatch(heureDe(match.debut))}</span>
    <span class="match__affiche">${t(match.affiche)}</span>
    <span class="match__sport match__sport--${match.sport}">${SPORTS[match.sport]}</span>
  </li>`;
}

function inscription(lien: string | undefined): Html {
  if (lien === undefined) return html``;
  return html`<p class="matchs__lettre"><a href="${lien}" rel="noopener" target="_blank">Recevoir le programme chaque semaine par e-mail <span class="visuellement-cache">(nouvel onglet)</span><span aria-hidden="true">↗</span></a></p>`;
}

function entreeMatchs(contenu: ContenuGreat, racine: string): Html {
  const sports = Object.values(SPORTS).map((sport) => html`<li>${sport}</li>`);
  return entree({
    titre: "Matchs",
    affiche: {
      photo: contenu.accueil.photos.matchs,
      encoches: [
        { place: "haut-droite", contenu: ligneEncoche("Les matchs de la semaine sur grand écran") },
        { place: "droite", contenu: html`<ul class="entree__liste" aria-label="Les sports retransmis">${sports}</ul>` },
        { place: "bas-gauche", contenu: reserverEncoche("Réserver une table", contenu.reglages.telephone) },
      ],
    },
  }, racine);
}

export function pageMatchs(contenu: ContenuGreat, racine: string, instant: string): Html {
  const { reglages } = contenu;
  const jours = parJour(matchsAVenir(contenu.matchs, instant));
  const sections = jours.map((jour) => html`<section class="jour" data-jusqua="${jour.fin}" aria-labelledby="jour-${jour.date}">
    <h2 class="jour__titre" id="jour-${jour.date}">${majusculeInitiale(dateLongue(jour.date))}</h2>
    <ul class="jour__matchs">${jour.matchs.map(ligne)}</ul>
  </section>`);
  return html`${entreeMatchs(contenu, racine)}
<div class="page page--matchs">
  <div class="programme" data-fraicheur>
    ${sections}
    <p class="programme__vide" data-si-vide${attribut("hidden", jours.length > 0)}>Pas de match annoncé pour l’instant. Pour un match précis, écrivez-nous.</p>
  </div>
  <p class="page__reserver">Un autre match vous intéresse ? Écrivez-nous à <a href="mailto:${reglages.email}">${reglages.email}</a>.</p>
  ${inscription(reglages.newsletter?.matchs)}
</div>`;
}
