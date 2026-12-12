/* La page du bar : ce qu'est le Great, avec les photos du lieu (D2, D3, D4). Chaque titre se loge
   dans une encoche de sa photo (principe 1), au coin tourné vers le texte ; sous le texte, deux
   photos d'appoint (D16) remplissent la colonne à côté de la grande photo. */

import type { ContenuGreat, PageBar } from "../../commun/types.ts";
import { html, t, type Html } from "../html.ts";
import { photoEncochee } from "./encoche.ts";
import { entree } from "./entree.ts";
import { galerie } from "./galerie.ts";

type Section = PageBar["sections"][number];

function titre(section: Section, index: number): Html {
  return html`<h2 class="lieu__titre" id="lieu-${index}">${t(section.titre)}</h2>`;
}

function lieu(section: Section, index: number, racine: string): Html {
  const cote = index % 2 === 0 ? "gauche" : "droite";
  const photo = section.image === undefined
    ? titre(section, index)
    : photoEncochee(
      section.image,
      { racine, tailles: "(min-width: 64em) 55vw, 100vw", classe: "lieu__photo", prioritaire: index === 0 },
      [{ place: cote === "gauche" ? "haut-droite" : "haut-gauche", contenu: titre(section, index) }],
    );
  return html`<section class="lieu lieu--${cote}" aria-labelledby="lieu-${index}">
    ${photo}
    <div class="lieu__colonne">
      <p class="lieu__texte">${t(section.texte)}</p>
      ${galerie(section.galerie, { racine, tailles: "(min-width: 64em) 20vw, 50vw" })}
    </div>
  </section>`;
}

export function pageBar(contenu: ContenuGreat, racine: string): Html {
  const { adresse, telephone } = contenu.reglages;
  return html`${entree({ titre: "Le bar", chapo: html`<p>${t(contenu.bar.chapo)}</p>` }, racine)}
<div class="page page--bar">
  ${contenu.bar.sections.map((section, index) => lieu(section, index, racine))}
  <p class="page__reserver">${adresse.rue}, ${adresse.npa} ${adresse.ville}. Réservations par téléphone : <a href="tel:${telephone.international}">${telephone.affiche}</a></p>
</div>`;
}
