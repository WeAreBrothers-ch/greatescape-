/* La liste géante (principe 2) : les rubriques tapées en très grand, une par ligne. Dès la
   tablette, les cinq noms tiennent dans un écran, à gauche, et un seul cadre photo reste à
   droite : il montre la rubrique pointée, son info vivante dans l'encoche. Une photo à la fois,
   jamais cinq (demande d'Eliott, 17.12.2026 : « il y a plein d'images »). Sur téléphone, chaque
   rubrique garde sa photo sous son nom. Les infos se retirent seules quand elles périment
   (attributs data-jusqua, lus par navigateur/fraicheur.ts). Les photos sont décoratives : le nom
   et l'info suffisent aux lecteurs d'écran. */

import { finDuMatch, limite, matchsAVenir } from "../../commun/calendrier.ts";
import { dateLongue, heureDe, heureMatch, periode } from "../../commun/temps.ts";
import type { Carte, CleRubrique, ContenuGreat, IdCarte } from "../../commun/types.ts";
import { attribut, html, t, type Html } from "../html.ts";
import { photoEncochee, type PlaceEncoche } from "./encoche.ts";
import { service } from "./service.ts";

interface Ligne {
  readonly cle: CleRubrique;
  readonly mot: string;
  readonly href: string;
  readonly detail: Html;
  /** Là où la photo est calme : l'écran des matchs et la bougie du bar restent visibles. */
  readonly place: PlaceEncoche;
}

/** Combien de prochains matchs la ligne garde en réserve, si la page reste ouverte longtemps. */
const MATCHS_EN_RESERVE = 12;

function carte(cartes: readonly Carte[], id: IdCarte): Carte {
  const trouvee = cartes.find((element) => element.id === id);
  if (trouvee === undefined) throw new Error(`Carte « ${id} » absente du contenu`);
  return trouvee;
}

function detail(contenu: Html | string): Html {
  return html`<span class="geant__detail">${contenu}</span>`;
}

function detailMenu(contenu: ContenuGreat, instant: string): Html {
  const midi = carte(contenu.cartes, "midi");
  const tousLesJours = carte(contenu.cartes, "tous-les-jours");
  const fin = limite(midi);
  const valable = midi.du !== undefined && midi.au !== undefined && fin !== undefined && instant <= fin;
  const ligneMidi = valable && midi.du !== undefined && midi.au !== undefined
    ? html`<span data-jusqua="${fin}">Menu midi ${periode(midi.du, midi.au)}</span>`
    : "";
  return html`<span class="geant__detail" data-fraicheur>${ligneMidi}<span data-si-vide${attribut("hidden", valable)}>${service(tousLesJours.service)}</span></span>`;
}

function detailMatchs(contenu: ContenuGreat, instant: string): Html {
  const prochains = matchsAVenir(contenu.matchs, instant).slice(0, MATCHS_EN_RESERVE);
  const lignes = prochains.map(
    (match, index) => html`<span data-jusqua="${finDuMatch(match)}"${attribut("hidden", index > 0)}>${t(match.affiche)}, ${dateLongue(match.debut)}, ${heureMatch(heureDe(match.debut))}</span>`,
  );
  return html`<span class="geant__detail" data-fraicheur data-un-seul>${lignes}<span data-si-vide${attribut("hidden", prochains.length > 0)}>Le programme de la semaine</span></span>`;
}

function lignes(contenu: ContenuGreat, instant: string): readonly Ligne[] {
  const { adresse } = contenu.reglages;
  return [
    { cle: "menu", mot: "Menu", href: "menu/", detail: detailMenu(contenu, instant), place: "bas-gauche" },
    { cle: "matchs", mot: "Matchs", href: "matchs/", detail: detailMatchs(contenu, instant), place: "bas-gauche" },
    { cle: "brunch", mot: "Brunch", href: "menu/#brunch", detail: detail(service(carte(contenu.cartes, "brunch").service)), place: "bas-gauche" },
    { cle: "bar", mot: "Le bar", href: "le-bar/", detail: detail(`${adresse.rue}, ${adresse.ville}`), place: "bas-droite" },
    { cle: "infos", mot: "Infos", href: "infos/", detail: detail("Horaires, réservation, jobs"), place: "bas-gauche" },
  ];
}

export function listeGeante(contenu: ContenuGreat, racine: string, instant: string): Html {
  const rubriques = lignes(contenu, instant).map((ligne) => {
    const options = { racine, tailles: "(min-width: 48em) min(45vw, 46rem), 96vw", classe: "geant__photo", decorative: true };
    const photo = photoEncochee(contenu.accueil.rubriques[ligne.cle], options, [{ place: ligne.place, contenu: ligne.detail }]);
    return html`<li><a class="geant__lien" href="${racine}${ligne.href}"><span class="geant__ligne"><span class="geant__mot">${ligne.mot}</span></span><div class="geant__cadre">${photo}</div></a></li>`;
  });
  return html`<nav class="geant" aria-label="Le site du Great">
  <ul class="geant__liste">${rubriques}</ul>
</nav>`;
}
