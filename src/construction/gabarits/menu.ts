/* La page du menu : le menu midi de la semaine, la carte de tous les jours, le brunch.
   Le menu midi d'une semaine passée n'est jamais affiché (construction et navigateur).
   L'entrée : la salle, les heures de la cuisine en haut, le sommaire en bas (principe 1).
   Chaque carte s'ouvre comme l'entrée d'une page : son titre en grand, puis sa photo, l'heure du
   service dans l'encoche. Trois niveaux (remarque d'Eliott du 12.12.2026 : « le texte est mal
   mis, pas du tout hiérarchisé ») : le titre de la carte, le titre de chaque rubrique, puis les
   plats. Dès la tablette, les rubriques coulent en colonnes, de haut en bas, comme sur une carte
   imprimée (css/menu-grille.css). Une photo de rubrique ferme sa rubrique, après les plats : elle
   ne s'empile jamais sous la photo de la carte (« il faut mieux les répartir »). */

import { limite } from "../../commun/calendrier.ts";
import { periode } from "../../commun/temps.ts";
import type { Carte, ContenuGreat, Plat, Rubrique } from "../../commun/types.ts";
import { attribut, html, t, type Html } from "../html.ts";
import { photoEncochee } from "./encoche.ts";
import { entree, ligneEncoche } from "./entree.ts";
import { tableHoraires } from "./pied.ts";

function plat(element: Plat): Html {
  const prix = element.prix === undefined ? "" : html`<span class="plat__prix">${t(element.prix)}</span>`;
  const description = element.description === undefined ? "" : html`<span class="plat__description">${t(element.description)}</span>`;
  return html`<li class="plat"><span class="plat__nom">${t(element.nom)}</span>${prix}${description}</li>`;
}

/** Le titre, la note, les plats, puis la photo : le même ordre pour toutes les rubriques. */
function rubrique(element: Rubrique, racine: string): Html {
  const titre = element.titre === undefined ? "" : html`<h3 class="rubrique__titre">${t(element.titre)}</h3>`;
  const note = element.note === undefined ? "" : html`<p class="rubrique__note">${t(element.note)}</p>`;
  const photo = element.image === undefined
    ? ""
    : photoEncochee(element.image, { racine, tailles: "(min-width: 28.5em) 26rem, 100vw", classe: "rubrique__photo" }, []);
  const plats = element.plats.length === 0 ? "" : html`<ul class="plats">${element.plats.map(plat)}</ul>`;
  const classe = element.plats.length === 0 ? "rubrique rubrique--sans-plats" : "rubrique";
  return html`<section class="${classe}">${titre}${note}${plats}${photo}</section>`;
}

function rubriques(carte: Carte, racine: string): readonly Html[] {
  return carte.rubriques.map((element) => rubrique(element, racine));
}

function contenuDatee(carte: Carte, racine: string, instant: string, telephone: string): Html {
  const fin = limite(carte);
  const valable = fin !== undefined && instant <= fin;
  const semaine = carte.du !== undefined && carte.au !== undefined ? html`<p class="carte__semaine">Semaine ${periode(carte.du, carte.au)}</p>` : "";
  const corps = valable ? html`<div data-jusqua="${fin}">${semaine}${rubriques(carte, racine)}</div>` : "";
  return html`<div data-fraicheur>${corps}<p class="carte__absent" data-si-vide${attribut("hidden", valable)}>Le menu midi de cette semaine n’est pas encore en ligne : il change chaque semaine. Pour le connaître, appelez le ${telephone}.</p></div>`;
}

/** Le titre de la carte en grand, puis sa photo, l'heure du service logée dans l'encoche. */
function teteDeCarte(carte: Carte, racine: string): Html {
  const titre = html`<h2 class="carte__titre" id="titre-${carte.id}">${t(carte.titre)}</h2>`;
  const service = html`<p class="carte__service">${t(carte.service)}</p>`;
  const photo = carte.image === undefined
    ? service
    : photoEncochee(carte.image, { racine, tailles: "(min-width: 28.5em) 26rem, 100vw", classe: "carte__photo" }, [{ place: "haut-droite", contenu: service }]);
  return html`<div class="carte__tete">${titre}${photo}</div>`;
}

function uneCarte(carte: Carte, racine: string, instant: string, telephone: string): Html {
  const corps = carte.au === undefined ? rubriques(carte, racine) : contenuDatee(carte, racine, instant, telephone);
  return html`<section class="carte" id="${carte.id}" aria-labelledby="titre-${carte.id}">
  ${teteDeCarte(carte, racine)}
  ${corps}
</section>`;
}

function inscription(lien: string | undefined): Html {
  if (lien === undefined) return html``;
  return html`<p class="menu__lettre"><a href="${lien}" rel="noopener" target="_blank">Recevoir le menu midi chaque lundi par e-mail <span class="visuellement-cache">(nouvel onglet)</span><span aria-hidden="true">↗</span></a></p>`;
}

function entreeMenu(contenu: ContenuGreat, racine: string): Html {
  const sommaire = contenu.cartes.map((carte) => html`<li><a href="#${carte.id}">${t(carte.titre)}</a></li>`);
  /* Les horaires de la cuisine : dans l'encoche sur tablette et ordinateur, sous la photo sur
     téléphone (css/entree.css) */
  const horaires = tableHoraires(contenu.reglages.horairesCuisine, "Horaires de la cuisine");
  return entree({
    titre: "Menu",
    affiche: {
      photo: contenu.accueil.photos.salle,
      encoches: [
        { place: "haut-droite", contenu: html`<div class="entree__horaires">${ligneEncoche("La cuisine est ouverte")}${horaires}</div>` },
        { place: "bas-gauche", contenu: html`<nav class="sommaire" aria-label="Dans le menu"><ul>${sommaire}</ul></nav>` },
      ],
    },
    chapo: html`<div class="entree__horaires"><p>${t("La cuisine est ouverte :")}</p>${horaires}</div>`,
  }, racine);
}

export function pageMenu(contenu: ContenuGreat, racine: string, instant: string): Html {
  const { reglages } = contenu;
  return html`${entreeMenu(contenu, racine)}
<div class="page page--menu">
  ${contenu.cartes.map((carte) => uneCarte(carte, racine, instant, reglages.telephone.affiche))}
  <p class="page__reserver">Réservations uniquement par téléphone : <a href="tel:${reglages.telephone.international}">${reglages.telephone.affiche}</a></p>
  ${inscription(reglages.newsletter?.menu)}
</div>`;
}
