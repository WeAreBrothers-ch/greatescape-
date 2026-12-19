/* Une carte du menu : à gauche, quand elle est servie et le sommaire de ses rubriques, qui suit la
   lecture ; à droite, les plats phares, puis toutes les rubriques, l'une sous l'autre. Les plats
   d'une rubrique se lisent en deux colonnes, de gauche à droite, rangée par rangée. */

import { limite } from "../../commun/calendrier.ts";
import { periode } from "../../commun/temps.ts";
import type { Carte, IdCarte, Plat, Reglages, Rubrique } from "../../commun/types.ts";
import { attribut, html, t, type Html } from "../html.ts";
import { fiches, platsPhares } from "./fiches.ts";
import { lignePrix } from "./prix.ts";
import { service } from "./service.ts";

const TITRE_PHARES = "Les plats phares";

/** L'adresse d'une rubrique dans la page : « tous-les-jours-smash-burgers ». */
export function ancre(carte: IdCarte, titre: string): string {
  const mot = titre.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]+/gu, "-").replace(/^-|-$/gu, "");
  return `${carte}-${mot}`;
}

function plat(element: Plat): Html {
  const description = element.description === undefined ? "" : html`<p class="plat__description">${t(element.description)}</p>`;
  return html`<li class="plat">${lignePrix(element.nom, element.prix)}${description}</li>`;
}

function rubrique(element: Rubrique, carte: IdCarte): Html {
  const { titre, note, plats } = element;
  const tete = titre === undefined ? "" : html`<h3 class="rubrique__titre">${t(titre)}</h3>`;
  const precision = note === undefined ? "" : html`<p class="rubrique__note">${t(note)}</p>`;
  const liste = plats.length === 0 ? "" : html`<ul class="plats">${plats.map(plat)}</ul>`;
  const id = titre === undefined ? "" : html` id="${ancre(carte, titre)}"`;
  return html`<section class="rubrique"${id}>${tete}${precision}${liste}</section>`;
}

function phares(carte: Carte, racine: string): Html {
  const plats = platsPhares(carte);
  if (plats.length === 0) return html``;
  return html`<section class="rubrique" id="${ancre(carte.id, TITRE_PHARES)}"><h3 class="rubrique__titre">${TITRE_PHARES}</h3>${fiches(plats, racine)}</section>`;
}

/** Le menu midi : ses plats jusqu'au dernier jour de sa semaine, puis une phrase. */
function contenuDate(carte: Carte, fin: string, instant: string, telephone: Reglages["telephone"]): Html {
  const valable = instant <= fin;
  const semaine = carte.du !== undefined && carte.au !== undefined ? html`<p class="carte__semaine">Semaine ${periode(carte.du, carte.au)}</p>` : "";
  const corps = valable ? html`<div data-jusqua="${fin}">${semaine}${carte.rubriques.map((element) => rubrique(element, carte.id))}</div>` : "";
  return html`<div data-fraicheur>${corps}<p class="carte__absent" data-si-vide${attribut("hidden", valable)}>Le menu midi de cette semaine n’est pas encore en ligne. Pour le connaître, appelez le <a href="tel:${telephone.international}">${telephone.affiche}</a>.</p></div>`;
}

function sommaire(carte: Carte): Html {
  const titres = carte.rubriques.flatMap(({ titre }) => (titre === undefined ? [] : [titre]));
  if (titres.length === 0) return html``;
  const liens = [...(platsPhares(carte).length === 0 ? [] : [TITRE_PHARES]), ...titres];
  return html`<nav class="carte__sommaire" aria-label="Rubriques : ${t(carte.titre)}"><p class="carte__aller">Aller directement à</p><ul class="carte__liens">${liens.map((titre) => html`<li><a href="#${ancre(carte.id, titre)}">${t(titre)}</a></li>`)}</ul></nav>`;
}

export function uneCarte(carte: Carte, racine: string, instant: string, telephone: Reglages["telephone"]): Html {
  const fin = limite(carte);
  const contenu = fin === undefined
    ? html`${phares(carte, racine)}${carte.rubriques.map((element) => rubrique(element, carte.id))}`
    : contenuDate(carte, fin, instant, telephone);
  return html`<section class="carte" id="${carte.id}" aria-labelledby="titre-${carte.id}">
  <div class="carte__tete">
    <h2 class="visuellement-cache" id="titre-${carte.id}">${t(carte.titre)}</h2>
    <p class="carte__service">${service(carte.service)}</p>
    ${sommaire(carte)}
  </div>
  <div class="carte__corps">${contenu}</div>
</section>`;
}
