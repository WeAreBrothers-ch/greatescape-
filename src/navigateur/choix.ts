/* Le choix d'un menu, en douceur : la pastille glisse jusqu'au nom choisi et la page ne saute pas.
   L'ouverture des cartes reste en CSS (css/menu.css) et le mouvement aussi (css/choix.css) ; ici, on
   ne fait que mesurer le trajet. Sans ce fichier, tout marche, mais d'un coup. */

const GLISSE = "choix__onglet--glisse";
const FONDU = "cartes--fondu";

interface Bords {
  readonly gauche: number;
  readonly droite: number;
}

function deplacement(lien: Element, bout: "::before" | "::after"): number {
  return new DOMMatrixReadOnly(getComputedStyle(lien, bout).transform).m41;
}

/** Les bords de la pastille tels qu'on les voit, même si elle est encore en train de glisser. */
function bordsVisibles(onglet: HTMLElement, lien: HTMLAnchorElement): Bords {
  const { left, right } = onglet.getBoundingClientRect();
  return { gauche: left + deplacement(lien, "::before"), droite: right + deplacement(lien, "::after") };
}

/** Fait partir la pastille de là où elle était ; css/choix.css l'amène à sa place. */
function glisser(onglet: HTMLElement, depart: Bords): void {
  const { left, right } = onglet.getBoundingClientRect();
  const gauche = depart.gauche - left;
  const droite = depart.droite - right;
  const milieu = Number.parseFloat(getComputedStyle(onglet, "::before").width);
  onglet.style.setProperty("--gauche", `${gauche}px`);
  onglet.style.setProperty("--droite", `${droite}px`);
  onglet.style.setProperty("--etirement", `${(milieu + droite - gauche) / milieu}`);
  onglet.classList.add(GLISSE);
}

/** Ouvre la carte. Barre déjà en haut de l'écran : on arrive au début de la carte. Sinon la page
    reste où elle est, ou monte doucement si la barre est trop basse pour qu'on voie la carte. */
function ouvrir(adresse: string, barre: HTMLElement): void {
  const { top } = barre.getBoundingClientRect();
  const collee = top <= Number.parseFloat(getComputedStyle(barre).top) + 1;
  const hauteur = window.scrollY;
  window.location.hash = adresse;
  if (collee) return;
  const debut = window.scrollY;
  window.scrollTo({ top: hauteur, behavior: "instant" });
  if (top < window.innerHeight / 2) return;
  const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: debut, behavior: calme ? "instant" : "smooth" });
}

function clicSimple(clic: MouseEvent): boolean {
  return clic.button === 0 && !clic.metaKey && !clic.ctrlKey && !clic.shiftKey && !clic.altKey;
}

export function initChoix(): void {
  const barre = document.querySelector<HTMLElement>(".choix");
  const cartes = document.querySelector<HTMLElement>(".cartes");
  const onglets = [...document.querySelectorAll<HTMLElement>(".choix__onglet")];
  if (barre === null || cartes === null) return;
  const ouvert = (): HTMLElement | undefined => onglets.find((onglet) => getComputedStyle(onglet, "::before").visibility === "visible");

  for (const onglet of onglets) {
    const lien = onglet.querySelector("a");
    lien?.addEventListener("click", (clic) => {
      const ancien = ouvert();
      const ancienLien = ancien?.querySelector("a");
      if (!clicSimple(clic) || ancien === undefined || ancien === onglet || !ancienLien) return;
      clic.preventDefault();
      const depart = bordsVisibles(ancien, ancienLien);
      /* Ouvert au clavier, l'onglet change sans animation (UI-20) : detail y vaut toujours 0 */
      const auDoigt = clic.detail > 0;
      onglets.forEach((autre) => autre.classList.remove(GLISSE));
      cartes.classList.toggle(FONDU, auDoigt);
      ouvrir(lien.hash, barre);
      if (auDoigt) glisser(onglet, depart);
    });
  }
}
