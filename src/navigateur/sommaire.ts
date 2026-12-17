/* Le menu : où on est. La carte ouverte est annoncée dans la barre du haut, et la rubrique qu'on
   lit est marquée dans le sommaire de gauche. L'ouverture des cartes elle-même est en CSS
   (css/menu.css) : sans ce fichier, tout marche encore. */

/** Tout ce qui a commencé au-dessus du premier tiers de l'écran, même très haut dans la page : la
    dernière de ces rubriques est celle qu'on lit, y compris dans l'espace qui la suit. */
const DEJA_COMMENCEES = "5000% 0px -65% 0px";

function marquer(liens: readonly HTMLAnchorElement[], id: string, valeur: "true" | "location"): void {
  for (const lien of liens) {
    if (lien.hash === `#${id}`) lien.setAttribute("aria-current", valeur);
    else lien.removeAttribute("aria-current");
  }
}

/** La carte visée par l'adresse (elle-même ou une de ses rubriques), sinon la première. */
function carteOuverte(cartes: readonly HTMLElement[]): HTMLElement | undefined {
  const visee = document.getElementById(window.location.hash.slice(1))?.closest<HTMLElement>(".carte");
  return cartes.find((carte) => carte === visee) ?? cartes[0];
}

function suivreLaLecture(carte: HTMLElement): void {
  const liens = [...carte.querySelectorAll<HTMLAnchorElement>(".carte__sommaire a")];
  if (liens.length === 0) return;
  const rubriques = [...carte.querySelectorAll(".rubrique[id]")];
  const commencees = new Set<Element>();
  const observateur = new IntersectionObserver((entrees) => {
    for (const entree of entrees) {
      if (entree.isIntersecting) commencees.add(entree.target);
      else commencees.delete(entree.target);
    }
    const lue = rubriques.findLast((rubrique) => commencees.has(rubrique));
    marquer(liens, lue?.id ?? "", "location");
  }, { rootMargin: DEJA_COMMENCEES });
  rubriques.forEach((rubrique) => observateur.observe(rubrique));
}

export function initSommaire(): void {
  const cartes = [...document.querySelectorAll<HTMLElement>(".carte")];
  const choix = [...document.querySelectorAll<HTMLAnchorElement>(".choix a")];
  if (cartes.length === 0) return;
  const annoncer = (): void => {
    const ouverte = carteOuverte(cartes);
    if (ouverte !== undefined) marquer(choix, ouverte.id, "true");
  };
  annoncer();
  window.addEventListener("hashchange", annoncer);
  cartes.forEach(suivreLaLecture);
}
