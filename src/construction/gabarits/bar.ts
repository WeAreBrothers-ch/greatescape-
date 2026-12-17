/* La page du bar : ce qu'est le Great, avec les photos du lieu (D2, D3, D4). Une photo par idée,
   toutes du même côté et à la même taille : on descend la page sans chercher où reprendre. Le
   titre se loge dans l'encoche tournée vers le texte (principe 1), et chaque texte finit par le
   lien vers la page qui répond à la question suivante. */

import type { ContenuGreat, PageBar } from "../../commun/types.ts";
import { html, t, type Html } from "../html.ts";
import { photoEncochee } from "./encoche.ts";
import { entree, ligneEncoche } from "./entree.ts";

function lieu(section: PageBar["sections"][number], index: number, racine: string): Html {
  const id = `lieu-${index + 1}`;
  const titre = html`<h2 class="lieu__titre" id="${id}">${t(section.titre)}</h2>`;
  return html`<section class="lieu" aria-labelledby="${id}">
    ${photoEncochee(section.image, { racine, tailles: "(min-width: 64em) min(56vw, 50rem), 96vw", classe: "lieu__photo" }, [{ place: "haut-droite", contenu: titre }])}
    <div class="lieu__texte">
      <p>${t(section.texte)}</p>
      <p><a class="lieu__lien" href="${racine}${section.lien.href}">${t(section.lien.libelle)}</a></p>
    </div>
  </section>`;
}

export function pageBar(contenu: ContenuGreat, racine: string): Html {
  const { adresse } = contenu.reglages;
  return html`${entree({
    titre: "Le bar",
    photo: contenu.accueil.rubriques.bar,
    encoche: ligneEncoche(`${adresse.rue}, ${adresse.ville}`),
    chapo: html`<p>${t(contenu.bar.chapo)}</p>`,
  }, racine)}
<div class="page page--bar">
  ${contenu.bar.sections.map((section, index) => lieu(section, index, racine))}
</div>`;
}
