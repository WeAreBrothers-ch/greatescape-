/* Retire ce qui a périmé depuis la construction du site : un match terminé, un menu midi
   d'une semaine passée, une affiche dont la date est passée. Même règle qu'à la
   construction (commun/calendrier.ts), à l'heure de Lausanne.
   - [data-jusqua="2026-12-12T18:30"] : caché après cet instant ;
   - [data-fraicheur] : un groupe ; son [data-si-vide] apparaît quand il ne reste rien ;
   - [data-un-seul] : le groupe ne montre que son premier élément encore valable. */

import { instantLocal } from "../commun/temps.ts";

/** Les éléments du groupe encore valables ; un élément sans date (une affiche sans fin) l'est toujours. */
function elementsValables(groupe: Element): readonly HTMLElement[] {
  return [...groupe.children].filter(
    (enfant): enfant is HTMLElement => enfant instanceof HTMLElement && enfant.dataset["siVide"] === undefined && enfant.dataset["perime"] === undefined,
  );
}

function rangerGroupe(groupe: HTMLElement): void {
  const valables = elementsValables(groupe);
  if (groupe.dataset["unSeul"] !== undefined) {
    valables.forEach((element, index) => {
      element.hidden = index > 0;
    });
  }
  const vide = groupe.querySelector<HTMLElement>(":scope > [data-si-vide]");
  if (vide !== null) vide.hidden = valables.length > 0;
}

export function rafraichir(maintenant: Date): void {
  const instant = instantLocal(maintenant);
  for (const element of document.querySelectorAll<HTMLElement>("[data-jusqua]")) {
    const limite = element.dataset["jusqua"] ?? "";
    if (limite < instant) {
      element.hidden = true;
      element.dataset["perime"] = "";
    }
  }
  /* Les groupes les plus profonds d'abord : un jour vide de matchs vide aussi le programme. */
  const groupes = [...document.querySelectorAll<HTMLElement>("[data-fraicheur]")].reverse();
  groupes.forEach(rangerGroupe);
}

/** Une fois à l'arrivée, puis chaque minute tant que la page reste ouverte (un écran au bar, un onglet oublié). */
export function initFraicheur(): void {
  rafraichir(new Date());
  window.setInterval(() => rafraichir(new Date()), 60_000);
}
