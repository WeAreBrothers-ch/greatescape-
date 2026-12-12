/* La liste géante (principe 2) : les rubriques tapées en très grand, une par ligne.
   Chaque ligne porte une info vivante, retirée dans le navigateur quand elle périme
   (attributs data-jusqua, lus par navigateur/fraicheur.ts). Chaque rubrique montre sa photo,
   l'info logée dans une encoche comme sur la une (principe 1) : sous son nom sur téléphone, avec
   une composition par rubrique (demande d'Eliott, 11.12.2026 : « différent à chaque fois ») ;
   à droite du nom sur ordinateur, en colonne (12.12.2026 : « plus chargé »). Entre les deux,
   sur tablette, la photo s'efface. Au survol de la souris, une autre photo suit le pointeur dans
   la case (navigateur/case-survol.ts). Ces photos sont décoratives : le nom et l'info suffisent
   aux lecteurs d'écran. */

import { finDuMatch, limite, matchsAVenir } from "../../commun/calendrier.ts";
import { dateLongue, heureDe, heureMatch, periode } from "../../commun/temps.ts";
import type { Carte, CleRubrique, ContenuGreat, IdCarte, ImageDuSite } from "../../commun/types.ts";
import { attribut, html, t, type Html } from "../html.ts";
import { photoEncochee, type PlaceEncoche } from "./encoche.ts";
import { image } from "./image.ts";

/** Le format de la photo d'une rubrique, sur téléphone. */
type Format = "couchee" | "large" | "carree" | "debout";

const RAPPORTS: Readonly<Record<Format, number>> = { couchee: 4 / 3, large: 3 / 2, carree: 1, debout: 4 / 5 };

/** Sur téléphone, chaque rubrique se compose autrement : où s'ouvre l'encoche, le format de la
    photo, le nom au-dessus ou en dessous (css/liste-geante.css). Deux textes ne se touchent
    jamais : un bord de photo les sépare toujours (remarque d'Eliott, 11.12.2026). Donc un nom en
    dessous n'est jamais suivi d'un nom au-dessus (les noms au-dessus viennent d'abord) ;
    l'encoche s'ouvre loin de son nom, et jamais contre le texte de la rubrique voisine, de
    l'autre côté du filet ; elle se pose là où la photo est calme (la bougie du bar, l'écran des
    matchs restent visibles). Seul le menu loge son info en haut à droite, sous son nom court,
    comme l'adresse de la une : la photo des huîtres n'est calme qu'en haut. Sur ordinateur, la
    photo commence juste après le mot : l'encoche s'ouvre à droite (« bureau »), et jamais en bas
    d'une rubrique quand la suivante a la sienne en haut. Vérifié par tests/construction.test.ts. */
interface Composition {
  readonly encoche: PlaceEncoche;
  readonly format: Format;
  readonly nom: "dessus" | "dessous";
  readonly bureau: PlaceEncoche;
}

interface Ligne {
  readonly cle: CleRubrique;
  readonly mot: string;
  readonly href: string;
  readonly detail: Html;
  readonly photo: ImageDuSite;
  readonly composition: Composition;
  /** La photo de la case, à la souris : une autre que celle de la rubrique. */
  readonly survol: ImageDuSite;
  /** Sur ordinateur seulement, une seconde photo avant celle de la rubrique. */
  readonly appoint?: ImageDuSite;
}

/** Combien de prochains matchs la ligne garde en réserve, si la page reste ouverte longtemps. */
const MATCHS_EN_RESERVE = 12;

function carte(cartes: readonly Carte[], id: IdCarte): Carte {
  const trouvee = cartes.find((element) => element.id === id);
  if (trouvee === undefined) throw new Error(`Carte « ${id} » absente du contenu`);
  return trouvee;
}

function detailMenu(contenu: ContenuGreat, instant: string): Html {
  const midi = carte(contenu.cartes, "midi");
  const tousLesJours = carte(contenu.cartes, "tous-les-jours");
  const fin = limite(midi);
  const valable = midi.du !== undefined && midi.au !== undefined && fin !== undefined && instant <= fin;
  const ligneMidi = valable && midi.du !== undefined && midi.au !== undefined
    ? html`<span data-jusqua="${fin}">Menu midi ${periode(midi.du, midi.au)}</span>`
    : "";
  return html`<span class="geant__detail" data-fraicheur>${ligneMidi}<span data-si-vide${attribut("hidden", valable)}>${t(tousLesJours.service)}</span></span>`;
}

function detailMatchs(contenu: ContenuGreat, instant: string): Html {
  const prochains = matchsAVenir(contenu.matchs, instant).slice(0, MATCHS_EN_RESERVE);
  const lignes = prochains.map(
    (match, index) => html`<span data-jusqua="${finDuMatch(match)}"${attribut("hidden", index > 0)}>${t(match.affiche)}, ${dateLongue(match.debut)}, ${heureMatch(heureDe(match.debut))}</span>`,
  );
  return html`<span class="geant__detail" data-fraicheur data-un-seul>${lignes}<span data-si-vide${attribut("hidden", prochains.length > 0)}>Le programme de la semaine</span></span>`;
}

function lignes(contenu: ContenuGreat, instant: string): readonly Omit<Ligne, "survol" | "appoint">[] {
  const { photos } = contenu.accueil;
  const brunch = carte(contenu.cartes, "brunch");
  const { adresse } = contenu.reglages;
  return [
    {
      cle: "menu", mot: "Menu", href: "menu/", detail: detailMenu(contenu, instant), photo: photos.huitres,
      composition: { encoche: "haut-droite", format: "couchee", nom: "dessus", bureau: "haut-droite" },
    },
    {
      cle: "matchs", mot: "Matchs", href: "matchs/", detail: detailMatchs(contenu, instant), photo: photos.matchs,
      composition: { encoche: "bas-gauche", format: "debout", nom: "dessus", bureau: "droite" },
    },
    {
      cle: "brunch", mot: "Brunch", href: "menu/#brunch", detail: html`<span class="geant__detail">${t(brunch.service)}</span>`, photo: photos.brunch,
      composition: { encoche: "haut-droite", format: "carree", nom: "dessous", bureau: "bas-droite" },
    },
    {
      cle: "bar", mot: "Le bar", href: "le-bar/", detail: html`<span class="geant__detail">${adresse.rue}, ${adresse.ville}</span>`, photo: photos.salle,
      composition: { encoche: "gauche", format: "large", nom: "dessous", bureau: "droite" },
    },
    {
      cle: "infos", mot: "Infos", href: "infos/", detail: html`<span class="geant__detail">Horaires, réservation, jobs</span>`, photo: photos.terrasse,
      composition: { encoche: "droite", format: "debout", nom: "dessous", bureau: "haut-droite" },
    },
  ];
}

/** Toutes les photos de la case, empilées ; le navigateur montre celle de la ligne survolée. */
function caseSurvol(liste: readonly Ligne[], racine: string): Html {
  const vues = liste.map(
    (ligne) => html`<span class="geant__vue" data-case="${ligne.cle}">${image(ligne.survol, { racine, tailles: "20rem", classe: "geant__photo", decorative: true })}</span>`,
  );
  return html`<div class="geant__case" aria-hidden="true">${vues}</div>`;
}

/** Largeur affichée de la photo : sur ordinateur, de la fin du mot au bord (moins de la moitié
    de l'écran) ; sur téléphone, plus large que l'écran quand le cadre est plus étroit que la photo
    (elle le remplit en débordant sur les côtés). */
function tailles(photo: ImageDuSite, format: Format): string {
  const debord = Math.max(1, photo.largeur / photo.hauteur / RAPPORTS[format]);
  return `(min-width: 64em) 45vw, ${Math.ceil(100 * debord)}vw`;
}

/** Une rubrique : son nom, et sa photo avec l'info dans une encoche (css/liste-geante.css). */
function rubrique(ligne: Ligne, racine: string): Html {
  const { encoche, format, nom, bureau } = ligne.composition;
  const options = { racine, tailles: tailles(ligne.photo, format), classe: `geant__affiche geant__affiche--${format}`, decorative: true };
  /* Une encoche pour le téléphone et la tablette, une pour l'ordinateur : une seule se voit */
  const affiche = photoEncochee(ligne.photo, options, [
    { place: encoche, contenu: ligne.detail, classe: "geant__baie--telephone" },
    { place: bureau, contenu: ligne.detail, classe: "geant__baie--bureau" },
  ]);
  const appoint = ligne.appoint === undefined
    ? ""
    : photoEncochee(ligne.appoint, { racine, tailles: "(min-width: 64em) 25vw, 1px", classe: "geant__appoint", decorative: true }, []);
  return html`<li><a class="geant__lien geant__lien--nom-${nom}" href="${racine}${ligne.href}" data-case="${ligne.cle}"><span class="geant__mot">${ligne.mot}</span>${appoint}${affiche}</a></li>`;
}

export function listeGeante(contenu: ContenuGreat, racine: string, instant: string): Html {
  const { survol, appoints } = contenu.accueil;
  const liste = lignes(contenu, instant).map((ligne): Ligne => {
    const appoint = appoints[ligne.cle];
    return { ...ligne, survol: survol[ligne.cle], ...(appoint === undefined ? {} : { appoint }) };
  });
  return html`<nav class="geant" aria-label="Le site du Great">
  <ul class="geant__liste">${liste.map((ligne) => rubrique(ligne, racine))}</ul>
  ${caseSurvol(liste, racine)}
</nav>`;
}
